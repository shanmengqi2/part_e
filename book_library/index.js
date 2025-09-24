const { ApolloServer } = require('apollo-server-express')
const { ApolloServerPluginDrainHttpServer } = require('apollo-server-core')
const { makeExecutableSchema } = require('@graphql-tools/schema')
const { WebSocketServer } = require('ws')
const { useServer } = require('graphql-ws/use/ws')
const { PubSub } = require('graphql-subscriptions')

const http = require('http')
const express = require('express')
const cors = require('cors')

const Book = require('./models/book.js')
const Author = require('./models/author.js')
const User = require('./models/user.js')
const { GraphQLError } = require('graphql')
const mongoose = require('mongoose')
const dotenv = require('dotenv')
const jwt = require('jsonwebtoken')

// Initialize PubSub instance
const pubsub = new PubSub()


// 通用错误处理函数
const handleMongooseError = (error, entityName = 'Entity') => {
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map(err => {
      if (err.kind === 'minlength') {
        return `${err.path} must be at least ${err.properties.minlength} characters long`
      }
      if (err.kind === 'required') {
        return `${err.path} is required`
      }
      if (err.kind === 'unique') {
        return `${err.path} must be unique`
      }
      return err.message
    })

    throw new GraphQLError(`${entityName} validation failed: ${messages.join(', ')}`, {
      extensions: {
        code: 'BAD_USER_INPUT',
        validationErrors: messages
      }
    })
  }

  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern)[0]
    const value = error.keyValue[field]
    throw new GraphQLError(`${entityName} with this ${field} '${value}' already exists`, {
      extensions: {
        code: 'BAD_USER_INPUT',
        field: field,
        value: value
      }
    })
  }

  throw new GraphQLError(`Saving ${entityName.toLowerCase()} failed`, {
    extensions: {
      code: 'INTERNAL_SERVER_ERROR',
      error: error.message
    }
  })
}

mongoose.set('strictQuery', false)
dotenv.config()

const MONGODB_URI = process.env.MONGODB_URI
mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('connected to MongoDB')
  })
  .catch((error) => {
    console.log('error connection to MongoDB:', error.message)
  })


const typeDefs = `
  type Book {
    title: String!
    author: Author!
    published: Int!
    genres: [String!]!
    id: ID!
  }
  
  type Author {
    name: String!
    born: Int
    bookCount: Int!
    id: ID!
  }

  type User {
    username: String!
    favoriteGenre: String
    id: ID!
  }

  type Token {
    value: String!
  } 
  
  type Query {
    bookCount: Int!
    authorCount: Int!
    allBooks(author: String, genres: String): [Book!]!
    allAuthors: [Author!]!
    me: User
  }

  type Mutation {
    addBook(
      title: String!
      author: String!
      published: Int!
      genres: [String!]!
    ): Book
    editAuthor(name: String!, setBornTo: Int!): Author
    createUser(
      username: String!
      favoriteGenre: String!
    ): User
    login(
      username: String!
      password: String!
    ): Token
  }

  type Subscription {
    bookAdded: Book!
  }
`

const resolvers = {
  Query: {
    bookCount: async () => {
      return Book.collection.countDocuments()
    },
    authorCount: async () => {
      return Author.collection.countDocuments()
    },
    allBooks: async (root, args) => {
      let query = {}

      if (args.genres) {
        query.genres = { $in: [args.genres] }
      }

      if (args.author) {
        const author = await Author.findOne({ name: args.author })
        if (author) {
          query.author = author._id
        }
      }

      return Book.find(query).populate('author')
    },
    allAuthors: async (root, args) => {
      return Author.find({})
    },
    me: async (root, args, context) => {

      return context.currentUser
    }
  },
  Author: {
    bookCount: async (root) => {
      return Book.countDocuments({ author: root._id })
    }
  },
  Mutation: {
    addBook: async (root, args, context) => {
      let author = await Author.findOne({ name: args.author })
      const currentUser = context.currentUser
      if (!currentUser) {
        throw new GraphQLError('not authenticated', {
          extensions: {
            code: 'BAD_USER_INPUT'
          }
        })
      }
      if (!author) {
        author = new Author({
          name: args.author
        })
        try {
          await author.save()
        } catch (error) {
          handleMongooseError(error, 'Author')
        }
      }

      const book = new Book({
        title: args.title,
        published: args.published,
        author: author,
        genres: args.genres
      })

      try {
        await book.save()
        await book.populate('author')
      } catch (error) {
        handleMongooseError(error, 'Book')
      }

      // Publish the book addition event for subscribers
      pubsub.publish('BOOK_ADDED', { bookAdded: book })

      return book
    },
    editAuthor: async (root, args, context) => {
      const currentUser = context.currentUser
      if (!currentUser) {
        throw new GraphQLError('not authenticated', {
          extensions: {
            code: 'BAD_USER_INPUT'
          }
        })
      }

      const author = await Author.findOne({ name: args.name })
      if (!author) {
        return null
      }

      author.born = args.setBornTo

      try {
        await author.save()
        return author
      } catch (error) {
        handleMongooseError(error, 'Author')
      }
    },
    // favoriteGenre
    createUser: async (root, args) => {
      const user = new User({ username: args.username, favoriteGenre: args.favoriteGenre })
      try {
        const savedUser = await user.save()

        return savedUser
      } catch (error) {
        throw new GraphQLError('Creating the user failed', {
          extensions: {
            code: 'BAD_USER_INPUT',
            invalidArgs: args.username,
            error
          }
        })
      }
    },
    login: async (root, args) => {
      const user = await User.findOne({ username: args.username })
      if (!user || args.password !== 'secret') {
        throw new GraphQLError('wrong credentials', {
          extensions: {
            code: 'BAD_USER_INPUT',
          }
        })
      }

      const userForToken = {
        username: user.username,
        id: user._id
      }

      return { value: jwt.sign(userForToken, process.env.JWT_SECRET) }
    }
  },
  Subscription: {
    bookAdded: {
      subscribe: () => pubsub.asyncIterableIterator('BOOK_ADDED')
    }
  }
}

const start = async () => {
  const app = express()

  // Add a simple root route
  app.get('/', (req, res) => {
    res.send('GraphQL Server is running! Visit <a href="/graphql">/graphql</a> for GraphQL Playground')
  })

  const httpServer = http.createServer(app)

  const wsServer = new WebSocketServer({
    server: httpServer,
    path: '/graphql',
  })

  const schema = makeExecutableSchema({ typeDefs, resolvers })
  const serverCleanup = useServer({ schema }, wsServer)

  const server = new ApolloServer({
    schema,
    context: async ({ req }) => {
      const auth = req ? req.headers.authorization : null
      if (auth && auth.startsWith('Bearer ')) {
        const decodedToken = jwt.verify(
          auth.substring(7), process.env.JWT_SECRET
        )
        const currentUser = await User.findById(decodedToken.id)
        return { currentUser }
      }
    },
    plugins: [
      ApolloServerPluginDrainHttpServer({ httpServer }),
      {
        async serverWillStart() {
          return {
            async drainServer() {
              await serverCleanup.dispose()
            },
          }
        },
      },
    ],
  })

  await server.start()
  server.applyMiddleware({ app })

  const PORT = 4000

  httpServer.listen(PORT, () =>
    console.log(`Server is now running on http://localhost:${PORT}`)
  )
}

start()