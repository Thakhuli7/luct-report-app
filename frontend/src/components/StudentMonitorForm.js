import React, { useState } from 'react';
import { Card, Button, Form, Alert } from 'react-bootstrap';

function StudentMonitorForm() {
  const [course, setCourse] = useState('');
  const [attendance, setAttendance] = useState('');
  const [progress, setProgress] = useState('');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setSuccess('');
    setError('');
    if (!course || !attendance || !progress) {
      setError('Please fill in all fields.');
      return;
    }
    // Here you would send the monitor data to the backend
    setSuccess('Your monitoring information has been submitted!');
    setCourse('');
    setAttendance('');
    setProgress('');
  };

  return (
    <Card className="mt-4 shadow-lg border-primary" style={{ borderWidth: 3 }}>
      <Card.Body>
        <h2 className="text-primary text-center mb-4" style={{ fontWeight: 700, letterSpacing: 1 }}>📈 Monitor Your Progress</h2>
        {error && <Alert variant="danger">{error}</Alert>}
        {success && <Alert variant="success">{success}</Alert>}
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>Course Name</Form.Label>
            <Form.Control
              type="text"
              placeholder="Enter course name"
              value={course}
              onChange={e => setCourse(e.target.value)}
              required
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Attendance (%)</Form.Label>
            <Form.Control
              type="number"
              placeholder="e.g. 95"
              value={attendance}
              onChange={e => setAttendance(e.target.value)}
              min={0}
              max={100}
              required
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Progress/Comments</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              placeholder="Describe your progress or any issues..."
              value={progress}
              onChange={e => setProgress(e.target.value)}
              required
            />
          </Form.Group>
          <div className="d-grid">
            <Button type="submit" variant="success" size="lg">
              Submit Monitoring Info
            </Button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
}

export default StudentMonitorForm;
