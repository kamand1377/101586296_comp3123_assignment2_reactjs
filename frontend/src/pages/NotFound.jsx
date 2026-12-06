import { Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="text-center py-5">
      <h1 className="display-5">404</h1>
      <p className="lead">The page you are looking for does not exist.</p>
      <Button as={Link} to="/employees">Go to employees</Button>
    </div>
  );
}
