import { useState } from 'react'
import { useMutation } from '@apollo/client/react'
import { Form, Button, Card, Badge, Row, Col, InputGroup } from 'react-bootstrap'
import { ADD_BOOKS, ALL_BOOKS } from '../queries'
import { useNavigate } from 'react-router-dom'
import { updateCache } from '../App'

const NewBook = () => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [published, setPublished] = useState('')
  const [genre, setGenre] = useState('')
  const [genres, setGenres] = useState([])

  const navigate = useNavigate()

  const [createBook] = useMutation(ADD_BOOKS, {
    refetchQueries: [{ query: ALL_BOOKS }],
    onError: (error) => {
      if (error.message) {
        console.log(error.message)
      }
    },
    update: (cache, response) => {
      // Update cache like demo does
      const commonQueries = [
        { query: ALL_BOOKS, variables: {} },
        { query: ALL_BOOKS, variables: { genres: null, author: null } },
        { query: ALL_BOOKS, variables: { genres: null } },
        { query: ALL_BOOKS, variables: { author: null } }
      ];

      commonQueries.forEach(queryConfig => {
        updateCache(cache, queryConfig, response.data.addBook);
      });
    }
  })

  const submit = async (event) => {
    event.preventDefault()

    // console.log('add book...')
    const year = Number(published)
    createBook({ variables: { title, author, published: year, genres } })

    setTitle('')
    setPublished('')
    setAuthor('')
    setGenres([])
    setGenre('')

    navigate('/books')
  }

  const addGenre = () => {
    if (genre.trim() && !genres.includes(genre.trim())) {
      setGenres(genres.concat(genre.trim()))
      setGenre('')
    }
  }

  const removeGenre = (genreToRemove) => {
    setGenres(genres.filter(g => g !== genreToRemove))
  }

  const handleGenreKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      addGenre()
    }
  }

  return (
    <Row className="justify-content-center">
      <Col md={8} lg={6}>
        <Card>
          <Card.Header>
            <h4 className="mb-0">添加新图书</h4>
          </Card.Header>
          <Card.Body>
            <Form onSubmit={submit}>
              <Form.Group className="mb-3">
                <Form.Label>书名</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="请输入书名"
                  value={title}
                  onChange={({ target }) => setTitle(target.value)}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>作者</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="请输入作者姓名"
                  value={author}
                  onChange={({ target }) => setAuthor(target.value)}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>出版年份</Form.Label>
                <Form.Control
                  type="number"
                  placeholder="请输入出版年份"
                  value={published}
                  onChange={({ target }) => setPublished(target.value)}
                  min="1000"
                  max={new Date().getFullYear()}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>类型标签</Form.Label>
                <InputGroup>
                  <Form.Control
                    type="text"
                    placeholder="请输入类型标签"
                    value={genre}
                    onChange={({ target }) => setGenre(target.value)}
                    onKeyDown={handleGenreKeyDown}
                  />
                  <Button
                    variant="outline-secondary"
                    onClick={addGenre}
                    disabled={!genre.trim()}
                  >
                    添加
                  </Button>
                </InputGroup>
                <Form.Text className="text-muted">
                  按回车键或点击添加按钮来添加类型标签
                </Form.Text>
              </Form.Group>

              {genres.length > 0 && (
                <Form.Group className="mb-3">
                  <Form.Label>已添加的类型标签：</Form.Label>
                  <div className="mt-2">
                    {genres.map((g, index) => (
                      <Badge
                        key={index}
                        bg="secondary"
                        className="me-2 mb-2"
                        style={{ cursor: 'pointer' }}
                        onClick={() => removeGenre(g)}
                        title="点击删除"
                      >
                        {g} ×
                      </Badge>
                    ))}
                  </div>
                  <Form.Text className="text-muted">
                    点击标签可以删除
                  </Form.Text>
                </Form.Group>
              )}

              <div className="d-grid">
                <Button
                  variant="primary"
                  type="submit"
                  size="lg"
                  disabled={!title.trim() || !author.trim() || !published}
                >
                  创建图书
                </Button>
              </div>
            </Form>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  )
}

export default NewBook