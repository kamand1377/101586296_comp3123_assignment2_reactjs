import { Modal, Button, Spinner } from 'react-bootstrap';

// Confirmation step before a delete request is sent
export default function DeleteConfirm({ employee, deleting, onCancel, onConfirm }) {
  return (
    <Modal show={!!employee} onHide={onCancel} centered>
      <Modal.Header closeButton><Modal.Title>Delete employee</Modal.Title></Modal.Header>
      <Modal.Body>
        Are you sure you want to delete <strong>{employee?.first_name} {employee?.last_name}</strong>? This cannot be undone.
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onCancel} disabled={deleting}>Cancel</Button>
        <Button variant="danger" onClick={onConfirm} disabled={deleting}>
          {deleting ? <><Spinner size="sm" className="me-2" />Deleting…</> : 'Delete'}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
