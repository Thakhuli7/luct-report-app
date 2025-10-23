import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import axios from 'axios';

function ReportForm() {
  const [formData, setFormData] = useState({
    faculty_name: 'Faculty of Information Communication Technology',
    class_name: '',
    week_of_reporting: '',
    date_of_lecture: '',
    course_name: '',
    course_code: '',
    lecturer_name: '',
    actual_students_present: '',
    total_registered_students: '',
    venue: '',
    scheduled_lecture_time: '',
    topic_taught: '',
    learning_outcomes: '',
    lecturers_recommendations: ''
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);


  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      await axios.post('http://localhost:5000/api/reports', formData);
      setMessage('Report submitted successfully!');
      setFormData({
        faculty_name: 'Faculty of Information Communication Technology',
        class_name: '',
        week_of_reporting: '',
        date_of_lecture: '',
        course_name: '',
        course_code: '',
        lecturer_name: '',
        actual_students_present: '',
        total_registered_students: '',
        venue: '',
        scheduled_lecture_time: '',
        topic_taught: '',
        learning_outcomes: '',
        lecturers_recommendations: ''
      });
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to submit report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="mt-4">
      <Row>
        <Col>
          <Card>
            <Card.Header>
              <h3>Lecturer Reporting Form</h3>
            </Card.Header>
            <Card.Body>
              {message && <Alert variant="success">{message}</Alert>}
              {error && <Alert variant="danger">{error}</Alert>}
              
              <Form onSubmit={handleSubmit}>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Faculty Name</Form.Label>
                      <Form.Control
                        type="text"
                        name="faculty_name"
                        value={formData.faculty_name}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Class Name</Form.Label>
                      <Form.Control
                        type="text"
                        name="class_name"
                        value={formData.class_name}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Week of Reporting</Form.Label>
                      <Form.Control
                        type="text"
                        name="week_of_reporting"
                        value={formData.week_of_reporting}
                        onChange={handleChange}
                        placeholder="e.g., Week 6"
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Date of Lecture</Form.Label>
                      <Form.Control
                        type="date"
                        name="date_of_lecture"
                        value={formData.date_of_lecture}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Course Name</Form.Label>
                      <Form.Control
                        type="text"
                        name="course_name"
                        value={formData.course_name}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Course Code</Form.Label>
                      <Form.Control
                        type="text"
                        name="course_code"
                        value={formData.course_code}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Lecturer's Name</Form.Label>
                      <Form.Control
                        type="text"
                        name="lecturer_name"
                        value={formData.lecturer_name}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={3}>
                    <Form.Group className="mb-3">
                      <Form.Label>Actual Students Present</Form.Label>
                      <Form.Control
                        type="number"
                        name="actual_students_present"
                        value={formData.actual_students_present}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={3}>
                    <Form.Group className="mb-3">
                      <Form.Label>Total Registered Students</Form.Label>
                      <Form.Control
                        type="number"
                        name="total_registered_students"
                        value={formData.total_registered_students}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Venue</Form.Label>
                      <Form.Control
                        type="text"
                        name="venue"
                        value={formData.venue}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Scheduled Lecture Time</Form.Label>
                      <Form.Control
                        type="text"
                        name="scheduled_lecture_time"
                        value={formData.scheduled_lecture_time}
                        onChange={handleChange}
                        placeholder="e.g., 08:00 - 10:00"
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-3">
                  <Form.Label>Topic Taught</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="topic_taught"
                    value={formData.topic_taught}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Learning Outcomes</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="learning_outcomes"
                    value={formData.learning_outcomes}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Lecturer's Recommendations</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="lecturers_recommendations"
                    value={formData.lecturers_recommendations}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

                <Button 
                  variant="primary" 
                  type="submit" 
                  disabled={loading}
                  className="w-100"
                >
                  {loading ? 'Submitting...' : 'Submit Report'}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default ReportForm;