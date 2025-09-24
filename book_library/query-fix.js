// 正确的GraphQL查询语句
export const ME = gql`
  query {
    me {
      username
      favoriteGenre
      id
    }
  }
`

// 或者在一行中，字段之间需要空格
export const ME_ONELINE = gql`query { me { username favoriteGenre id } }`