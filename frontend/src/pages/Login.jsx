import { useState } from 'react';
import { Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { loginRequest } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { parseApiError } from '../utils/errors';

export default function Login() {
  const [form, setForm] = useState({ identifier: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const location = useLocation();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.identifier.trim()) errs.identifier = 'Username or email is required';
    if (!form.password) errs.password = 'Password is required';
    setErrors(errs);
    setServerError('');
    if (Object.keys(errs).length) return;

    // contains "@" -> send as email, otherwise as username
    const id = form.identifier.trim();
    const body = id.includes('@') ? { email: id, password: form.password } : { username: id, password: form.password };

    setLoading(true);
    try {
      const res = await loginRequest(body);
      login(res.data.token, res.data.user);
      navigate('/employees', { replace: true });
    } catch (err) {
      setServerError(parseApiError(err).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="auth-card mx-auto shadow-sm">
      <Card.Body className="p-4">
        <h1 className="h3 mb-3">Login</h1>
        {params.get('session') === 'expired' && (
          <Alert variant="warning">Your session expired. Please log in again.</Alert>
        )}
        {location.state?.flash && <Alert variant="success">{location.state.flash}</Alert>}
        {serverError && <Alert variant="danger">{serverError}</Alert>}
        <Form noValidate onSubmit={handleSubmit}>
          <Form.Group className="mb-3" controlId="identifier">
            <Form.Label>Username or email</Form.Label>
            <Form.Control name="identifier" value={form.identifier} onChange={handleChange}
              isInvalid={!!errors.identifier} autoComplete="username" />
            <Form.Control.Feedback type="invalid">{errors.identifier}</Form.Control.Feedback>
          </Form.Group>
          <Form.Group className="mb-3" controlId="password">
            <Form.Label>Password</Form.Label>
            <Form.Control type="password" name="password" value={form.password} onChange={handleChange}
              isInvalid={!!errors.password} autoComplete="current-password" />
            <Form.Control.Feedback type="invalid">{errors.password}</Form.Control.Feedback>
          </Form.Group>
          <Button type="submit" className="w-100" disabled={loading}>
            {loading ? <><Spinner size="sm" className="me-2" />Logging in…</> : 'Login'}
          </Button>
        </Form>
        <p className="mt-3 mb-0 text-center">No account? <Link to="/signup">Sign up</Link></p>
      </Card.Body>
    </Card>
  );
}
