import { gql } from "@apollo/client"

export const ALL_AUTHORS = gql`
  query {
    allAuthors {
      id
      name
      born
      bookCount
    }
  }
`

export const ALL_BOOKS = gql`
  query queryBooks($author: String, $genres: String) {
    allBooks(genres: $genres, author: $author) {
      title
      author {
        name
      }
      published
      genres
    }
  }
`

export const ADD_BOOKS = gql`
  mutation createBook($title: String!, $author: String!, $published: Int!, $genres: [String!]! ) {
    addBook(
      title: $title,
      author: $author,
      published: $published,
      genres: $genres
    ) {
        title
        author {
          name
        }
        published
        genres
    }
  }
`

export const CHANGE_YEAR = gql`
  mutation changeYear($name: String!, $born: Int!) {
    editAuthor(
      name: $name,
      setBornTo: $born
    ) {
      name
      born
      id
    }
  }
`

export const USER_LOGIN = gql`
  mutation userLogin($username: String!, $password: String!) {
    login(username: $username, password: $password) {
      value
    }
  }
`

export const ME = gql`
  query {
    me {
      username
      favoriteGenre
      id
    }
  }
`

const BOOK_DETAILS = gql`
  fragment BookDetails on Book {
    title
    published
    genres
    author {
      name
      born
    }
  }
`

export const BOOK_ADDED = gql`
  subscription {
    bookAdded {
      ...BookDetails
    }
  }
  ${BOOK_DETAILS}
`