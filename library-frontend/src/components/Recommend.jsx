import { ME, ALL_BOOKS } from "../queries"
import { useQuery } from "@apollo/client/react"
import { Table, Card, Spinner, Alert, Badge } from "react-bootstrap"

const Recommend = () => {
  const userResult = useQuery(ME)
  const booksResult = useQuery(ALL_BOOKS, {
    variables: {
      genres: userResult.data?.me?.favoriteGenre
    },
    skip: !userResult.data?.me?.favoriteGenre
  })

  if (userResult.loading || booksResult.loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '200px' }}>
        <div className="text-center">
          <Spinner animation="border" role="status" className="mb-2">
            <span className="visually-hidden">加载中...</span>
          </Spinner>
          <div>正在加载推荐图书...</div>
        </div>
      </div>
    )
  }

  if (userResult.error || booksResult.error) {
    return (
      <Alert variant="danger">
        <Alert.Heading>加载失败</Alert.Heading>
        <p>无法加载推荐图书，请稍后重试。</p>
        <small className="text-muted">
          错误信息: {userResult.error?.message || booksResult.error?.message}
        </small>
      </Alert>
    )
  }

  if (!userResult.data?.me) {
    return (
      <Alert variant="warning">
        <Alert.Heading>需要登录</Alert.Heading>
        <p>请先登录以查看推荐图书。</p>
      </Alert>
    )
  }

  const user = userResult.data.me
  const books = booksResult.data?.allBooks || []

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">推荐图书 - {user.favoriteGenre}</h2>
        <Badge bg="success" pill>
          共 {books.length} 本推荐图书
        </Badge>
      </div>

      <Card>
        <Card.Body className="p-0">
          <Table striped hover responsive className="mb-0">
            <thead className="table-dark">
              <tr>
                <th>书名</th>
                <th>作者</th>
                <th className="text-center">出版年份</th>
              </tr>
            </thead>
            <tbody>
              {books.length === 0 ? (
                <tr>
                  <td colSpan="3" className="text-center text-muted py-4">
                    暂无推荐图书
                  </td>
                </tr>
              ) : (
                books.map((book) => (
                  <tr key={book.title}>
                    <td>
                      <strong>{book.title}</strong>
                    </td>
                    <td>{book.author.name}</td>
                    <td className="text-center">
                      <Badge bg="secondary" pill>
                        {book.published}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </div>
  )

}

export default Recommend