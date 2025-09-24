import { useState, useEffect, useCallback } from "react";
import { Routes, Route } from "react-router-dom";
import { Navbar, Nav, Container, Button, Alert } from "react-bootstrap";
import { LinkContainer } from "react-router-bootstrap";
import { useSubscription } from "@apollo/client/react";
import Authors from "./components/Authors";
import Books from "./components/Books";
import NewBook from "./components/NewBook";
import Login from "./components/Login";
import Recommend from "./components/Recommend";
import { BOOK_ADDED, ALL_BOOKS } from "./queries";

// function that takes care of manipulating cache - similar to demo
export const updateCache = (cache, query, addedBook) => {
  // helper that is used to eliminate saving same book twice
  const uniqByTitle = (books) => {
    let seen = new Set()
    return books.filter((book) => {
      let k = book.title
      return seen.has(k) ? false : seen.add(k)
    })
  }

  // Try to update cache for the query, handling potential errors gracefully
  try {
    cache.updateQuery(query, (data) => {
      if (!data || !data.allBooks) {
        return data
      }
      return {
        allBooks: uniqByTitle(data.allBooks.concat(addedBook)),
      }
    })
  } catch (error) {
    console.log('Cache update failed for query:', query, error)
  }
}

const App = () => {
  const [token, setToken] = useState(null);
  const [username, setUsername] = useState(null);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    const savedToken = localStorage.getItem("library-user-token");
    const savedUsername = localStorage.getItem("library-username");
    if (savedToken) {
      setToken(savedToken);
      setUsername(savedUsername);
    }
  }, []);

  const notify = useCallback((message) => {
    setNotification(message);
    setTimeout(() => {
      setNotification(null);
    }, 5000);
  }, []);

  useSubscription(BOOK_ADDED, {
    onData: ({ data, client }) => {
      const addedBook = data.data.bookAdded;
      notify(`新书《${addedBook.title}》已添加，作者：${addedBook.author.name}`);

      // Try to update cache for common query variations (like demo)
      const commonQueries = [
        { query: ALL_BOOKS, variables: {} },
        { query: ALL_BOOKS, variables: { genres: null, author: null } },
        { query: ALL_BOOKS, variables: { genres: null } },
        { query: ALL_BOOKS, variables: { author: null } }
      ];

      commonQueries.forEach(queryConfig => {
        updateCache(client.cache, queryConfig, addedBook);
      });

      // Also refetch as fallback to ensure all queries are updated
      client.refetchQueries({
        include: [ALL_BOOKS]
      });
    }
  });

  const logout = () => {
    setToken(null);
    setUsername(null);
    localStorage.removeItem("library-user-token");
    localStorage.removeItem("library-username");
  };

  return (
    <div>
      <Navbar bg="light" expand="lg">
        <Container>
          <Navbar.Brand href="/">图书馆</Navbar.Brand>
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="me-auto">
              <LinkContainer to="/authors">
                <Nav.Link>作者</Nav.Link>
              </LinkContainer>
              <LinkContainer to="/books">
                <Nav.Link>图书</Nav.Link>
              </LinkContainer>
              <LinkContainer to="/add">
                <Nav.Link>添加图书</Nav.Link>
              </LinkContainer>
              {token && (
                <LinkContainer to="/recommend">
                  <Nav.Link>推荐图书</Nav.Link>
                </LinkContainer>
              )}
              {!token && (
                <LinkContainer to="/login">
                  <Nav.Link>登录</Nav.Link>
                </LinkContainer>
              )}
            </Nav>
            {token && (
              <Nav>
                <Navbar.Text className="me-3">
                  欢迎回来，{username || "用户"}！
                </Navbar.Text>
                <Button variant="outline-secondary" size="sm" onClick={logout}>
                  退出登录
                </Button>
              </Nav>
            )}
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <Container className="mt-3">
        {notification && (
          <Alert variant="success" dismissible onClose={() => setNotification(null)}>
            {notification}
          </Alert>
        )}
        {!token ? (
          <div className="text-center">
            <p>请先登录以使用完整功能</p>
          </div>
        ) : null}
        <Routes>
          <Route path="/" element={<Authors />} />
          <Route path="/authors" element={<Authors />} />
          <Route path="/books" element={<Books />} />
          <Route path="/add" element={<NewBook />} />
          <Route path="/recommend" element={<Recommend />} />
          <Route path="/login" element={<Login setToken={setToken} setUsername={setUsername} />} />
        </Routes>
      </Container>
    </div>
  );
};

export default App;
