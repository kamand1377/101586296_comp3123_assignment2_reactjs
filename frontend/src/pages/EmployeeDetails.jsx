import { useEffect, useState } from 'react';
import { Card, Spinner, Alert, Button, Image, Row, Col } from 'react-bootstrap';
import { Link, useLocation, useParams } from 'react-router-dom';
import { getEmployee, pictureUrl } from '../api/employees';
import { parseApiError } from '../utils/errors';
import { formatDate, formatSalary } from '../utils/format';

export default function EmployeeDetails() {
  const { id } = useParams();
  const location = useLocation();
  const [employee, setEmployee] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getEmployee(id)
      .then((res) => setEmployee(res.data.employee))
      .catch((err) => setError(parseApiError(err).message)); // 403 / 404 shown as a friendly message
  }, [id]);

  if (error) return (
    <Alert variant="danger">
      <Alert.Heading className="h5">Cannot open this employee</Alert.Heading>
      <p className="mb-2">{error}</p>
      <Button as={Link} to="/employees" variant="outline-danger" size="sm">Back to my employees</Button>
    </Alert>
  );
  if (!employee) return <div className="text-center py-5"><Spinner /></div>;

  const rows = [
    ['Email', employee.email],
    ['Position', employee.position],
    ['Department', employee.department],
    ['Salary', formatSalary(employee.salary)],
    ['Date of joining', formatDate(employee.date_of_joining)]
  ];

  return (
    <Card className="shadow-sm">
      <Card.Body className="p-4">
        {location.state?.flash && <Alert variant="success">{location.state.flash}</Alert>}
        <Row className="align-items-center">
          <Col md={4} className="text-center mb-3">
            <Image src={pictureUrl(employee.profile_picture)} alt={`${employee.first_name} ${employee.last_name}`} className="avatar-lg border" />
          </Col>
          <Col md={8}>
            <h1 className="h3">{employee.first_name} {employee.last_name}</h1>
            <dl className="row mb-0">
              {rows.map(([label, value]) => (
                <div key={label} className="d-contents">
                  <dt className="col-sm-4">{label}</dt>
                  <dd className="col-sm-8">{value}</dd>
                </div>
              ))}
            </dl>
          </Col>
        </Row>
        <div className="mt-3 d-flex gap-2">
          <Button as={Link} to={`/employees/${employee._id}/edit`} variant="warning">Update</Button>
          <Button as={Link} to="/employees" variant="secondary">Back to list</Button>
        </div>
      </Card.Body>
    </Card>
  );
}
