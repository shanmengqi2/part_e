/* eslint-disable react/prop-types */
import { useState } from "react"
import { useQuery } from "@apollo/client/react"
import { ALL_BOOKS } from "../queries"
import { Table, Card, Spinner, Alert, Badge } from "react-bootstrap"

const GenreList = ({ books, selectedGenre, onGenreSelect }) => {
  let genresList = []

  if (books && books.length > 0) {
    books.forEach(book => {
      if (book.genres && Array.isArray(book.genres)) {
        book.genres.forEach(genre => {
          if (!genresList.includes(genre)) {
            genresList.push(genre)
          }
        })
      }
    })
  }

  return (
    <div>
      {genresList.length > 0 ? (
        <div className="mt-3">
          <h5>筛选类型:</h5>
          {/* 添加"所有类型"选项 */}
          <Badge
            key="all"
            bg={selectedGenre === null ? "success" : "secondary"}
            className="me-2 mb-2"
            style={{ cursor: "pointer" }}
            onClick={() => onGenreSelect(null)}
          >
            所有类型
          </Badge>
          {genresList.map(genre => (
            <Badge
              key={genre}
              bg={selectedGenre === genre ? "success" : "secondary"}
              className="me-2 mb-2"
              style={{ cursor: "pointer" }}
              onClick={() => onGenreSelect(genre)}
            >
              {genre}
            </Badge>
          ))}
        </div>
      ) : (
        <div className="mt-3 text-muted">
          暂无类型信息
        </div>
      )}
    </div>
  )
}

const Books = () => {
  const [selectedGenre, setSelectedGenre] = useState(null)

  // 获取筛选后的图书列表
  const result = useQuery(ALL_BOOKS, {
    variables: {
      genres: selectedGenre
    }
  })

  // 获取所有图书用于生成完整的类型列表
  const allBooksResult = useQuery(ALL_BOOKS, {
    variables: {
      genres: null
    },
    // 只在初始加载时执行，后续不重新获取
    fetchPolicy: 'cache-first'
  })

  if (result.loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '200px' }}>
        <div className="text-center">
          <Spinner animation="border" role="status" className="mb-2">
            <span className="visually-hidden">加载中...</span>
          </Spinner>
          <div>正在加载图书数据...</div>
        </div>
      </div>
    )
  }

  if (result.error) {
    return (
      <Alert variant="danger">
        <Alert.Heading>加载失败</Alert.Heading>
        <p>无法加载图书数据，请稍后重试。</p>
        <small className="text-muted">错误信息: {result.error.message}</small>
      </Alert>
    )
  }

  const books = result.data.allBooks
  // 用于类型列表的完整图书数据
  const allBooks = allBooksResult.data?.allBooks || books

  const handleGenreSelect = (genre) => {
    setSelectedGenre(genre)
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">
          图书列表
          {selectedGenre && (
            <small className="text-muted ms-2">
              - {selectedGenre}
            </small>
          )}
        </h2>
        <Badge bg="info" pill>
          共 {books.length} 本图书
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
                    暂无图书数据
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
      <GenreList
        books={allBooks}
        selectedGenre={selectedGenre}
        onGenreSelect={handleGenreSelect}
      />
    </div>
  )
}

export default Books
