import { useState } from "react";
import { Form, Button, Alert } from "react-bootstrap";
import { useMutation } from "@apollo/client/react";
import { useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import { USER_LOGIN } from "../queries";

const Login = ({ setToken, setUsername }) => {
  const [username, setUsernameInput] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const [login, { loading }] = useMutation(USER_LOGIN, {
    onError: (error) => {
      setError(error.graphQLErrors[0]?.message || "登录失败");
    },
    onCompleted: (data) => {
      const token = data.login.value;
      setToken(token);
      setUsername(username);
      localStorage.setItem("library-user-token", token);
      localStorage.setItem("library-username", username);
      setUsernameInput("");
      setPassword("");
      setError("");
      navigate("/");
    },
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!username || !password) {
      setError("请输入用户名和密码");
      return;
    }
    login({ variables: { username, password } });
  };

  return (
    <div>
      <h2>登录</h2>
      {error && <Alert variant="danger">{error}</Alert>}
      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3">
          <Form.Label>用户名</Form.Label>
          <Form.Control
            type="text"
            value={username}
            onChange={({ target }) => setUsernameInput(target.value)}
            placeholder="请输入用户名"
          />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>密码</Form.Label>
          <Form.Control
            type="password"
            value={password}
            onChange={({ target }) => setPassword(target.value)}
            placeholder="请输入密码"
          />
        </Form.Group>
        <Button variant="primary" type="submit" disabled={loading}>
          {loading ? "登录中..." : "登录"}
        </Button>
      </Form>
    </div>
  );
};

Login.propTypes = {
  setToken: PropTypes.func.isRequired,
  setUsername: PropTypes.func.isRequired,
};

export default Login;