import { useState } from 'react';
import { Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { signupRequest } from '../api/auth';
import { parseApiError } from '../utils/errors';
import { validateSignup } from '../utils/validation';

export default function Signup() {
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateSignup(form);
    setErrors(errs);
    setServerError('');
    if (Object.keys(errs).length) return;

    setLoading(true);
    try {
      await signupRequest(form);
      navigate('/login', { replace: true, state: { flash: 'Account created. Please log in.' } });
    } catch (err) {
      const { message, fields } = parseApiError(err);
      setServerError(message);
      setErrors(fields);
    } finally {
      setLoading(false);
    }
  };

  const field = (name, label, type = 'text', help) => (
    <Form.Group className="mb-3" controlId={name}>
      <Form.Label>{label}</Form.Label>
      <Form.Control type={type} name={name} value={form[name]} onChange={handleChange} isInvalid={!!errors[name]} />
      {help && <Form.Text muted>{help}</Form.Text>}
      <Form.Control.Feedback type="invalid">{errors[name]}</Form.Control.Feedback>
    </Form.Group>
  );

  return (
    <Card className="auth-card mx-auto shadow-sm">
      <Card.Body className="p-4">
        <h1 className="h3 mb-3">Sign up</h1>
        {serverError && <Alert variant="danger">{serverError}</Alert>}
        <Form noValidate onSubmit={handleSubmit}>
          {field('username', 'Username')}
          {field('email', 'Email', 'email')}
          {field('password', 'Password', 'password', '8+ characters with uppercase, lowercase and a number')}
          <Button type="submit" className="w-100" disabled={loading}>
            {loading ? <><Spinner size="sm" className="me-2" />Creating account…</> : 'Create account'}
          </Button>
        </Form>
        <p className="mt-3 mb-0 text-center">Have an account? <Link to="/login">Login</Link></p>
      </Card.Body>
    </Card>
  );
}
