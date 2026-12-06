import { useEffect, useState } from 'react';
import { Card, Spinner, Alert, Button } from 'react-bootstrap';
import { Link, useNavigate, useParams } from 'react-router-dom';
import EmployeeForm from '../components/EmployeeForm';
import { getEmployee, updateEmployee } from '../api/employees';
import { parseApiError } from '../utils/errors';
import { toInputDate } from '../utils/format';

export default function EditEmployee() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [serverError, setServerError] = useState('');
  const [serverFields, setServerFields] = useState({});

  useEffect(() => {
    getEmployee(id)
      .then((res) => setEmployee(res.data.employee))
      .catch((err) => setLoadError(parseApiError(err).message));
  }, [id]);

  const handleSubmit = async (formData) => {
    setServerError('');
    try {
      await updateEmployee(id, formData);
      navigate(`/employees/${id}`, { state: { flash: 'Employee updated successfully.' } });
    } catch (err) {
      const { message, fields } = parseApiError(err);
      setServerError(message);
      setServerFields(fields);
    }
  };

  if (loadError) return (
    <Alert variant="danger">{loadError} <Button as={Link} to="/employees" variant="link">Back to list</Button></Alert>
  );
  if (!employee) return <div className="text-center py-5"><Spinner /></div>;

  const initial = {
    first_name: employee.first_name, last_name: employee.last_name, email: employee.email,
    position: employee.position, department: employee.department,
    salary: employee.salary, date_of_joining: toInputDate(employee.date_of_joining)
  };

  return (
    <Card className="shadow-sm">
      <Card.Body className="p-4">
        <h1 className="h3 mb-4">Update Employee</h1>
        <EmployeeForm initial={initial} currentPicture={employee.profile_picture} submitLabel="Update employee"
          onSubmit={handleSubmit} serverError={serverError} serverFields={serverFields} />
      </Card.Body>
    </Card>
  );
}
