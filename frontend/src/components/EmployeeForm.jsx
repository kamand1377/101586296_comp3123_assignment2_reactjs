import { useEffect, useState } from 'react';
import { Form, Row, Col, Button, Alert, Spinner, Image } from 'react-bootstrap';
import { validateEmployee, validateImage } from '../utils/validation';
import { pictureUrl } from '../api/employees';

const EMPTY = { first_name: '', last_name: '', email: '', position: '', department: '', salary: '', date_of_joining: '' };

// Shared by Add and Edit. "initial" pre-fills the form; "onSubmit" receives a FormData.
export default function EmployeeForm({ initial, currentPicture, submitLabel, onSubmit, serverError, serverFields }) {
  const [form, setForm] = useState(initial || EMPTY);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => { setErrors(serverFields || {}); }, [serverFields]);

  // free the preview URL when it changes or the form closes
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleFile = (e) => {
    const chosen = e.target.files[0];
    const problem = validateImage(chosen);
    if (problem) {
      setErrors({ ...errors, profile_picture: problem });
      setFile(null); setPreview(''); e.target.value = '';
      return;
    }
    setErrors({ ...errors, profile_picture: undefined });
    setFile(chosen || null);
    setPreview(chosen ? URL.createObjectURL(chosen) : '');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateEmployee(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;

    // FormData = multipart/form-data, so text fields and the image travel together
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.append(key, String(value).trim()));
    if (file) data.append('profile_picture', file);

    setSaving(true);
    try { await onSubmit(data); } finally { setSaving(false); }
  };

  const field = (name, label, type = 'text', extra = {}) => (
    <Form.Group as={Col} md={6} className="mb-3" controlId={name}>
      <Form.Label>{label}</Form.Label>
      <Form.Control type={type} name={name} value={form[name]} onChange={handleChange} isInvalid={!!errors[name]} {...extra} />
      <Form.Control.Feedback type="invalid">{errors[name]}</Form.Control.Feedback>
    </Form.Group>
  );

  return (
    <Form noValidate onSubmit={handleSubmit}>
      {serverError && <Alert variant="danger">{serverError}</Alert>}
      <Row>
        {field('first_name', 'First name')}
        {field('last_name', 'Last name')}
        {field('email', 'Email', 'email')}
        {field('position', 'Position')}
        {field('department', 'Department')}
        {field('salary', 'Salary (CAD)', 'number', { min: 1, step: 'any' })}
        {field('date_of_joining', 'Date of joining', 'date')}
        <Form.Group as={Col} md={6} className="mb-3" controlId="profile_picture">
          <Form.Label>Profile picture (JPEG, PNG or WebP, max 2 MB)</Form.Label>
          <Form.Control type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFile}
            isInvalid={!!errors.profile_picture} />
          <Form.Control.Feedback type="invalid">{errors.profile_picture}</Form.Control.Feedback>
        </Form.Group>
      </Row>
      <div className="d-flex align-items-center gap-3 mb-3">
        <Image src={preview || pictureUrl(currentPicture)} alt="Profile picture preview" className="avatar-lg border" />
        <span className="text-muted">{preview ? 'New picture preview' : currentPicture ? 'Current picture' : 'No picture yet'}</span>
      </div>
      <Button type="submit" disabled={saving}>
        {saving ? <><Spinner size="sm" className="me-2" />Saving…</> : submitLabel}
      </Button>
    </Form>
  );
}
