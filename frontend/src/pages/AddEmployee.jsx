import { useState } from 'react';
import { Card } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import EmployeeForm from '../components/EmployeeForm';
import { createEmployee } from '../api/employees';
import { parseApiError } from '../utils/errors';

export default function AddEmployee() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [serverFields, setServerFields] = useState({});

  const handleSubmit = async (formData) => {
    setServerError('');
    try {
      await createEmployee(formData);
      navigate('/employees', { state: { flash: 'Employee added successfully.' } });
    } catch (err) {
      const { message, fields } = parseApiError(err);
      setServerError(message);
      setServerFields(fields);
    }
  };

  return (
    <Card className="shadow-sm">
      <Card.Body className="p-4">
        <h1 className="h3 mb-4">Add Employee</h1>
        <EmployeeForm submitLabel="Save employee" onSubmit={handleSubmit}
          serverError={serverError} serverFields={serverFields} />
      </Card.Body>
    </Card>
  );
}
