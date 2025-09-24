/* eslint-disable react/prop-types */

import { useQuery, useMutation } from "@apollo/client/react"
import { Table, Card, Spinner, Alert, Badge, Form, Row, Col, Button } from "react-bootstrap"
import { ALL_AUTHORS, CHANGE_YEAR } from "../queries"
import { useState } from "react"

const SetBirthyear = ({ authors }) => {
  // const [name, setName] = useState('')
  const [birthYear, setBirthYear] = useState('')
  const [selectedAuthor, setSelectedAuthor] = useState('')

  const [changeYear] = useMutation(CHANGE_YEAR)

  const submit = (event) => {
    event.preventDefault()
    changeYear({ variables: { name: selectedAuthor, born: Number(birthYear) } })

    // setName('')
    setBirthYear('')
    setSelectedAuthor('')

  }

  const handleOptionChange = (event) => {
    const selectedName = event.target.value
    setSelectedAuthor(selectedName)
    // setName(selectedName)

    const selectedAuthorData = authors.find(author => author.name === selectedName)
    if (selectedAuthorData) {
      setBirthYear(selectedAuthorData.born ? String(selectedAuthorData.born) : '')
    }
  }
  return (
    <Row className="justify-content-center">
      <Col md={8} lg={6}>
        <Card className="shadow-sm">
          <Card.Header className="bg-primary text-white">
            <h4 className="mb-0">修改作者出生年份</h4>
          </Card.Header>
          <Card.Body>
            <Form onSubmit={submit}>
              {/* <Form.Group className="mb-3">
                <Form.Label>name</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="请输入作者姓名"
                  value={name}
                  onChange={({ target }) => setName(target.value)}
                  required
                />
              </Form.Group> */}

              <Form.Group className="mb-3">
                <Form.Label>author</Form.Label>
                <Form.Select
                  aria-label="选择作者"
                  onChange={handleOptionChange}
                  value={selectedAuthor}
                >
                  <option value="" disabled>Choose a Author</option>
                  {authors.map(author => <option key={author.id} value={author.name}>{author.name}</option>)}
                  {/* <option value="1">One</option>
                  <option value="2">Two</option>
                  <option value="3">Three</option> */}
                </Form.Select>
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>born</Form.Label>
                <Form.Control
                  type="number"
                  placeholder={selectedAuthor ? '请输入出生年份' : "请先选择作者"}
                  value={birthYear}
                  onChange={({ target }) => setBirthYear(target.value)}
                  required
                  disabled={selectedAuthor === '' ? true : false}
                />
              </Form.Group>
              <div className="d-grid">
                <Button
                  variant="primary"
                  type="submit"
                  size="lg"
                  disabled={!String(birthYear).trim()}
                >
                  update author
                </Button>
              </div>
            </Form>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  )
}

const Authors = () => {
  const result = useQuery(ALL_AUTHORS)

  if (result.loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '200px' }}>
        <div className="text-center">
          <Spinner animation="border" role="status" className="mb-2">
            <span className="visually-hidden">加载中...</span>
          </Spinner>
          <div>正在加载作者数据...</div>
        </div>
      </div>
    )
  }

  if (result.error) {
    return (
      <Alert variant="danger">
        <Alert.Heading>加载失败</Alert.Heading>
        <p>无法加载作者数据，请稍后重试。</p>
        <small className="text-muted">错误信息: {result.error.message}</small>
      </Alert>
    )
  }

  const authors = result.data.allAuthors

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">作者列表</h2>
        <Badge bg="info" pill>
          共 {authors.length} 位作者
        </Badge>
      </div>

      <Card>
        <Card.Body className="p-0">
          <Table striped hover responsive className="mb-0">
            <thead className="table-dark">
              <tr>
                <th>姓名</th>
                <th>出生年份</th>
                <th className="text-center">作品数量</th>
              </tr>
            </thead>
            <tbody>
              {authors.length === 0 ? (
                <tr>
                  <td colSpan="3" className="text-center text-muted py-4">
                    暂无作者数据
                  </td>
                </tr>
              ) : (
                authors.map((a) => (
                  <tr key={a.name}>
                    <td>
                      <strong>{a.name}</strong>
                    </td>
                    <td>
                      {a.born ? (
                        <span>{a.born}</span>
                      ) : (
                        <span className="text-muted fst-italic">未知</span>
                      )}
                    </td>
                    <td className="text-center">
                      <Badge bg="secondary" pill>
                        {a.bookCount}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      <div className="mt-5">
        <SetBirthyear authors={authors} />
      </div>
    </div>
  )
}

export default Authors
