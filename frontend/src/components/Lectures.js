import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Form, Modal } from 'react-bootstrap';
import { useAuth } from '../contexts/AuthContext';

function Lectures() {
  const { user } = useAuth();
  const [lectures, setLectures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingLecture, setEditingLecture] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    course: '',
    lecturer: '',
    date: '',
    time: '',
    duration: '',
    room: '',
    max_students: ''
  });

  // Fetch lectures from backend
  const fetchLectures = async () => {
    try {
      const token = localStorage.getItem('token');
      console.log('🔑 Fetching lectures with token:', token ? 'Exists' : 'Missing');
      
      const response = await fetch('http://localhost:5000/api/lectures', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      console.log('📡 Fetch response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ Lectures fetched:', data);
        setLectures(data);
      } else {
        console.error('❌ Failed to fetch lectures');
        const error = await response.text();
        console.error('Error details:', error);
      }
    } catch (error) {
      console.error('🚨 Error fetching lectures:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLectures();
  }, []);

  const handleShowModal = (lecture = null) => {
    if (lecture) {
      setEditingLecture(lecture);
      setFormData({
        title: lecture.title,
        course: lecture.course,
        lecturer: lecture.lecturer,
        date: lecture.date,
        time: lecture.time,
        duration: lecture.duration,
        room: lecture.room,
        max_students: lecture.max_students.toString()
      });
    } else {
      setEditingLecture(null);
      setFormData({
        title: '',
        course: '',
        lecturer: '',
        date: '',
        time: '',
        duration: '',
        room: '',
        max_students: ''
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingLecture(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    console.log('📝 Form data being sent:', formData);
    
    try {
      const token = localStorage.getItem('token');
      console.log('🔑 Token for request:', token ? 'Exists' : 'Missing');
      
      if (!token) {
        alert('Please login again - no authentication token found');
        return;
      }

      const lectureData = {
        title: formData.title,
        course: formData.course,
        lecturer: formData.lecturer,
        date: formData.date,
        time: formData.time,
        duration: formData.duration,
        room: formData.room,
        max_students: parseInt(formData.max_students) || 0
      };

      console.log('🚀 Sending lecture data:', lectureData);

      const response = await fetch('http://localhost:5000/api/lectures', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(lectureData)
      });

      console.log('📡 Response status:', response.status);
      
      if (response.ok) {
        const result = await response.json();
        console.log('✅ Lecture created successfully:', result);
        alert('Lecture created successfully!');
        fetchLectures();
        handleCloseModal();
      } else {
        const error = await response.json();
        console.error('❌ Failed to create lecture:', error);
        alert('Failed to create lecture: ' + (error.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('🚨 Network error:', error);
      alert('Network error: ' + error.message);
    }
  };

  const handleDelete = async (lectureId) => {
    if (window.confirm('Are you sure you want to delete this lecture?')) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:5000/api/lectures/${lectureId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          console.log('✅ Lecture deleted successfully');
          fetchLectures();
        } else {
          console.error('Failed to delete lecture');
        }
      } catch (error) {
        console.error('Error deleting lecture:', error);
      }
    }
  };

  if (loading) {
    return (
      <Container className="mt-4">
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <Row>
        <Col>
          <Card className="shadow-sm">
            <Card.Header className="bg-primary text-white d-flex justify-content-between align-items-center">
              <h3 className="mb-0">📚 Lecture Management</h3>
              <Button 
                variant="light" 
                onClick={() => handleShowModal()}
              >
                + Add New Lecture
              </Button>
            </Card.Header>
            <Card.Body>
              <p className="text-muted">
                Welcome, {user?.name}! Manage all lectures across the program.
              </p>
              
              <Table responsive striped hover className="mt-4">
                <thead className="table-dark">
                  <tr>
                    <th>Title</th>
                    <th>Course</th>
                    <th>Lecturer</th>
                    <th>Date & Time</th>
                    <th>Duration</th>
                    <th>Room</th>
                    <th>Max Students</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {lectures.map((lecture) => (
                    <tr key={lecture.id}>
                      <td>
                        <strong>{lecture.title}</strong>
                      </td>
                      <td>{lecture.course}</td>
                      <td>{lecture.lecturer}</td>
                      <td>
                        {lecture.date} at {lecture.time}
                      </td>
                      <td>{lecture.duration}</td>
                      <td>{lecture.room}</td>
                      <td>{lecture.max_students}</td>
                      <td>
                        <Button 
                          variant="outline-primary" 
                          size="sm" 
                          className="me-1"
                          onClick={() => handleShowModal(lecture)}
                        >
                          Edit
                        </Button>
                        <Button 
                          variant="outline-danger" 
                          size="sm"
                          onClick={() => handleDelete(lecture.id)}
                        >
                          Delete
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>

              {lectures.length === 0 && (
                <div className="text-center py-4">
                  <p className="text-muted">No lectures scheduled yet.</p>
                  <Button 
                    variant="primary"
                    onClick={() => handleShowModal()}
                  >
                    Schedule First Lecture
                  </Button>
                </div>
              )}

              {/* Lecture Management Modal */}
              <Modal show={showModal} onHide={handleCloseModal} size="lg">
                <Modal.Header closeButton>
                  <Modal.Title>
                    {editingLecture ? 'Edit Lecture' : 'Add New Lecture'}
                  </Modal.Title>
                </Modal.Header>
                <Form onSubmit={handleSubmit}>
                  <Modal.Body>
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Lecture Title *</Form.Label>
                          <Form.Control
                            type="text"
                            value={formData.title}
                            onChange={(e) => setFormData({...formData, title: e.target.value})}
                            required
                            placeholder="Enter lecture title"
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Course *</Form.Label>
                          <Form.Control
                            type="text"
                            value={formData.course}
                            onChange={(e) => setFormData({...formData, course: e.target.value})}
                            required
                            placeholder="Enter course name"
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Lecturer *</Form.Label>
                          <Form.Control
                            type="text"
                            value={formData.lecturer}
                            onChange={(e) => setFormData({...formData, lecturer: e.target.value})}
                            required
                            placeholder="Enter lecturer name"
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Date *</Form.Label>
                          <Form.Control
                            type="date"
                            value={formData.date}
                            onChange={(e) => setFormData({...formData, date: e.target.value})}
                            required
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Time *</Form.Label>
                          <Form.Control
                            type="time"
                            value={formData.time}
                            onChange={(e) => setFormData({...formData, time: e.target.value})}
                            required
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Duration *</Form.Label>
                          <Form.Control
                            type="text"
                            value={formData.duration}
                            onChange={(e) => setFormData({...formData, duration: e.target.value})}
                            placeholder="e.g., 2 hours"
                            required
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Room *</Form.Label>
                          <Form.Control
                            type="text"
                            value={formData.room}
                            onChange={(e) => setFormData({...formData, room: e.target.value})}
                            required
                            placeholder="Enter room number"
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Maximum Students *</Form.Label>
                          <Form.Control
                            type="number"
                            value={formData.max_students}
                            onChange={(e) => setFormData({...formData, max_students: e.target.value})}
                            required
                            min="1"
                            placeholder="Enter max students"
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                  </Modal.Body>
                  <Modal.Footer>
                    <Button variant="secondary" onClick={handleCloseModal}>
                      Cancel
                    </Button>
                    <Button variant="primary" type="submit">
                      {editingLecture ? 'Update Lecture' : 'Create Lecture'}
                    </Button>
                  </Modal.Footer>
                </Form>
              </Modal>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default Lectures;