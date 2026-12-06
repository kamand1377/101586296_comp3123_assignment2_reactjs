import { useEffect, useState } from 'react';
import { Table, Button, Form, Row, Col, Spinner, Alert, Image, Card } from 'react-bootstrap';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getEmployees, searchEmployees, deleteEmployee, pictureUrl } from '../api/employees';
import { parseApiError } from '../utils/errors';
import { formatSalary } from '../utils/format';
import DeleteConfirm from '../components/DeleteConfirm';

export default function EmployeeList() {
  const location = useLocation();
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [flash, setFlash] = useState(location.state?.flash || '');
  const [search, setSearch] = useState({ department: '', position: '' });
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const isSearching = !!(search.department.trim() || search.position.trim());

  // Load the full list, or call the SEARCH API when a search box has text.
  // Debounce: wait 400 ms after the last keystroke before sending one request.
  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const params = {};
        if (search.department.trim()) params.department = search.department.trim();
        if (search.position.trim()) params.position = search.position.trim();
        const res = isSearching ? await searchEmployees(params) : await getEmployees();
        setEmployees(res.data.employees);
      } catch (err) {
        setError(parseApiError(err).message);
      } finally {
        setLoading(false);
      }
    }, 400);
    return () => clearTimeout(timer); // a new keystroke cancels the previous timer
  }, [search.department, search.position, isSearching]);

  useEffect(() => {
    if (location.state?.flash) navigate(location.pathname, { replace: true, state: null }); // show once
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteEmployee(toDelete._id);
      setEmployees(employees.filter((e) => e._id !== toDelete._id));
      setFlash(`${toDelete.first_name} ${toDelete.last_name} was deleted.`);
    } catch (err) {
      setError(parseApiError(err).message);
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 mb-0">Employees</h1>
        <Button as={Link} to="/employees/add">+ Add Employee</Button>
      </div>

      {flash && <Alert variant="success" dismissible onClose={() => setFlash('')}>{flash}</Alert>}

      <Card className="mb-3 shadow-sm">
        <Card.Body>
          <Form onSubmit={(e) => e.preventDefault()}>
            <Row className="g-2 align-items-end">
              <Col md={5}>
                <Form.Label htmlFor="s-dept">Search by department</Form.Label>
                <Form.Control id="s-dept" placeholder="e.g. Engineering" value={search.department}
                  onChange={(e) => setSearch({ ...search, department: e.target.value })} />
              </Col>
              <Col md={5}>
                <Form.Label htmlFor="s-pos">Search by position</Form.Label>
                <Form.Control id="s-pos" placeholder="e.g. Developer" value={search.position}
                  onChange={(e) => setSearch({ ...search, position: e.target.value })} />
              </Col>
              <Col md={2}>
                <Button variant="outline-secondary" className="w-100" disabled={!isSearching}
                  onClick={() => setSearch({ department: '', position: '' })}>Clear search</Button>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      {isSearching && !loading && !error && (
        <p className="text-muted">{employees.length} result(s) for your search.</p>
      )}

      {error && <Alert variant="danger">{error}</Alert>}

      {loading ? (
        <div className="text-center py-5"><Spinner /> <span className="ms-2">Loading employees…</span></div>
      ) : !error && employees.length === 0 ? (
        <Alert variant="info">
          {isSearching ? 'No employees match your search.' : 'No employees yet. Click "Add Employee" to create your first one.'}
        </Alert>
      ) : !error && (
        <Table responsive hover className="bg-white shadow-sm align-middle">
          <thead className="table-light">
            <tr><th>Photo</th><th>Name</th><th>Email</th><th>Position</th><th>Department</th><th>Salary</th><th className="text-end">Actions</th></tr>
          </thead>
          <tbody>
            {employees.map((e) => (
              <tr key={e._id}>
                <td><Image src={pictureUrl(e.profile_picture)} alt={`${e.first_name} ${e.last_name}`} className="avatar" /></td>
                <td>{e.first_name} {e.last_name}</td>
                <td>{e.email}</td>
                <td>{e.position}</td>
                <td>{e.department}</td>
                <td>{formatSalary(e.salary)}</td>
                <td className="text-end text-nowrap">
                  <Button as={Link} to={`/employees/${e._id}`} size="sm" variant="info" className="me-1">View</Button>
                  <Button as={Link} to={`/employees/${e._id}/edit`} size="sm" variant="warning" className="me-1">Update</Button>
                  <Button size="sm" variant="danger" onClick={() => setToDelete(e)}>Delete</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      <DeleteConfirm employee={toDelete} deleting={deleting} onCancel={() => setToDelete(null)} onConfirm={handleDelete} />
    </>
  );
}
