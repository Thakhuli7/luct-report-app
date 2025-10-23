import React, { useState, useEffect, useCallback } from 'react';
import { Container, Row, Col, Card, Form, Button, Table, Badge, Alert, Modal, ProgressBar } from 'react-bootstrap';
import axios from 'axios';

const Rating = () => {
  const [ratings, setRatings] = useState([]);
  const [lectures, setLectures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [selectedLecture, setSelectedLecture] = useState(null);
  const [ratingForm, setRatingForm] = useState({
    lecture_id: '',
    rating_value: 5,
    feedback: '',
    aspects: {
      content_quality: 5,
      teaching_style: 5,
      engagement: 5,
      organization: 5,
      communication: 5
    }
  });
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const fetchRatings = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/ratings', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      let filteredRatings = res.data;
      if (user.role === 'student') {
        filteredRatings = res.data.filter(rating => rating.student_id === user.id);
      } else if (user.role === 'lecturer') {
        filteredRatings = res.data.filter(rating => rating.lecturer_name === user.name);
      }
      
      setRatings(filteredRatings);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching ratings:', err);
      setError('Failed to fetch ratings. Please make sure the backend is running.');
      setLoading(false);
    }
  }, [user.role, user.id, user.name]);

  const fetchLectures = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/reports', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLectures(res.data);
    } catch (err) {
      console.error('Failed to fetch lectures');
    }
  }, []);

  useEffect(() => {
    fetchRatings();
    fetchLectures();
  }, [fetchRatings, fetchLectures]);

  const handleRatingSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    try {
      const token = localStorage.getItem('token');
      
      const ratingData = {
        lecture_id: parseInt(ratingForm.lecture_id),
        rating_value: parseInt(ratingForm.rating_value),
        feedback: ratingForm.feedback
      };

      console.log('Sending rating data:', ratingData);

      // Fixed: Remove the unused 'response' variable assignment
      await axios.post('http://localhost:5000/api/ratings', ratingData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setShowRatingModal(false);
      setSuccess('Rating submitted successfully!');
      setRatingForm({
        lecture_id: '',
        rating_value: 5,
        feedback: '',
        aspects: {
          content_quality: 5,
          teaching_style: 5,
          engagement: 5,
          organization: 5,
          communication: 5
        }
      });
      fetchRatings();
    } catch (err) {
      console.error('Rating submission error:', err);
      setError(err.response?.data?.message || 'Failed to submit rating. Please try again.');
    }
  };

  const openRatingModal = (lecture) => {
    setSelectedLecture(lecture);
    setRatingForm(prev => ({
      ...prev,
      lecture_id: lecture.id
    }));
    setShowRatingModal(true);
  };

  const getRatingColor = (rating) => {
    if (rating >= 4) return 'success';
    if (rating >= 3) return 'warning';
    return 'danger';
  };

  const getRatingText = (rating) => {
    if (rating >= 4.5) return 'Excellent ⭐⭐⭐⭐⭐';
    if (rating >= 4) return 'Very Good ⭐⭐⭐⭐';
    if (rating >= 3.5) return 'Good ⭐⭐⭐';
    if (rating >= 3) return 'Average ⭐⭐';
    if (rating >= 2) return 'Poor ⭐';
    return 'Very Poor';
  };

  const calculateAverageRating = (ratingsList) => {
    if (ratingsList.length === 0) return '0.0';
    const total = ratingsList.reduce((sum, rating) => sum + rating.rating_value, 0);
    return (total / ratingsList.length).toFixed(1);
  };

  const getLecturerRatings = () => {
    const lecturerRatings = {};
    ratings.forEach(rating => {
      if (!lecturerRatings[rating.lecturer_name]) {
        lecturerRatings[rating.lecturer_name] = [];
      }
      lecturerRatings[rating.lecturer_name].push(rating);
    });
    return lecturerRatings;
  };

  const renderStars = (rating) => {
    return '⭐'.repeat(Math.floor(rating)) + '☆'.repeat(5 - Math.floor(rating));
  };

  if (loading) {
    return (
      <Container className="mt-4">
        <div className="text-center py-5">
          <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }} role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <h5 className="mt-3 text-primary">Loading Rating System...</h5>
        </div>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <Row className="mb-4">
        <Col>
          <div className="text-center">
            <h1 className="display-5 fw-bold text-primary mb-3">
              🎯 Rating & Feedback System
            </h1>
            <p className="lead text-muted">
              {user.role === 'student' ? 'Share your learning experience and help improve teaching quality' :
               user.role === 'lecturer' ? 'Receive valuable feedback to enhance your teaching methods' :
               'Monitor teaching excellence and student satisfaction across the faculty'}
            </p>
          </div>
        </Col>
      </Row>

      {error && <Alert variant="danger" className="text-center">{error}</Alert>}
      {success && <Alert variant="success" className="text-center">{success}</Alert>}

      <Row className="mb-4">
        <Col md={3} className="mb-3">
          <Card className="h-100 border-0 shadow-sm" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <Card.Body className="text-center text-white">
              <h2>📊</h2>
              <h3 className="mb-1 fw-bold">{ratings.length}</h3>
              <small>Total Ratings</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="h-100 border-0 shadow-sm" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
            <Card.Body className="text-center text-white">
              <h2>⭐</h2>
              <h3 className="mb-1 fw-bold">{calculateAverageRating(ratings)}</h3>
              <small>Average Rating</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="h-100 border-0 shadow-sm" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
            <Card.Body className="text-center text-white">
              <h2>📚</h2>
              <h3 className="mb-1 fw-bold">{lectures.length}</h3>
              <small>Available Lectures</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="h-100 border-0 shadow-sm" style={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' }}>
            <Card.Body className="text-center text-white">
              <h2>🚀</h2>
              <h3 className="mb-1 fw-bold">
                {ratings.length > 0 ? Math.max(...ratings.map(r => r.rating_value)) : 0}
              </h3>
              <small>Highest Rating</small>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {user.role === 'student' && (
        <Row className="mt-4">
          <Col>
            <Card className="border-0 shadow-lg">
              <Card.Header className="bg-primary text-white py-3">
                <h5 className="mb-0 fw-bold">
                  🎓 Available Lectures for Rating
                </h5>
              </Card.Header>
              <Card.Body className="p-0">
                {lectures.length === 0 ? (
                  <div className="text-center py-5">
                    <div className="text-muted mb-3" style={{ fontSize: '4rem' }}>📝</div>
                    <h5 className="text-muted">No lectures available for rating</h5>
                    <p className="text-muted">Check back later for new lectures to rate</p>
                  </div>
                ) : (
                  <div className="table-responsive">
                    <Table hover className="mb-0">
                      <thead className="table-dark">
                        <tr>
                          <th>Course Details</th>
                          <th>Lecturer</th>
                          <th>Date</th>
                          <th>Topic</th>
                          <th>My Rating</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {lectures.map(lecture => {
                          const myRating = ratings.find(r => r.lecture_id === lecture.id);
                          return (
                            <tr key={lecture.id} className="align-middle">
                              <td>
                                <div>
                                  <strong className="text-primary">{lecture.course_name}</strong>
                                  <br />
                                  <small className="text-muted">{lecture.course_code}</small>
                                </div>
                              </td>
                              <td>
                                <span className="fw-semibold">{lecture.lecturer_name}</span>
                              </td>
                              <td>
                                <small className="text-muted">
                                  {new Date(lecture.date_of_lecture).toLocaleDateString()}
                                </small>
                              </td>
                              <td>
                                <div className="text-truncate" style={{ maxWidth: '200px' }}>
                                  {lecture.topic_taught}
                                </div>
                              </td>
                              <td>
                                {myRating ? (
                                  <div>
                                    <Badge bg={getRatingColor(myRating.rating_value)} className="fs-6">
                                      {myRating.rating_value}/5 {renderStars(myRating.rating_value)}
                                    </Badge>
                                    <br />
                                    <small className="text-muted">{getRatingText(myRating.rating_value)}</small>
                                  </div>
                                ) : (
                                  <Badge bg="secondary" className="fs-6">
                                    Not Rated
                                  </Badge>
                                )}
                              </td>
                              <td>
                                <Button 
                                  onClick={() => openRatingModal(lecture)}
                                  variant={myRating ? "outline-warning" : "primary"}
                                  className="fw-bold"
                                >
                                  {myRating ? '✏️ Update' : '⭐ Rate Now'}
                                </Button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </Table>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {user.role === 'lecturer' && (
        <Row className="mt-4">
          <Col md={8}>
            <Card className="border-0 shadow-lg">
              <Card.Header className="bg-success text-white py-3">
                <h5 className="mb-0 fw-bold">📈 My Lecture Ratings</h5>
              </Card.Header>
              <Card.Body>
                {ratings.length === 0 ? (
                  <div className="text-center py-5">
                    <div className="text-muted mb-3" style={{ fontSize: '4rem' }}>⭐</div>
                    <h5 className="text-muted">No ratings received yet</h5>
                    <p className="text-muted">Student ratings will appear here once submitted</p>
                  </div>
                ) : (
                  <div className="table-responsive">
                    <Table hover>
                      <thead className="table-light">
                        <tr>
                          <th>Course</th>
                          <th>Date Rated</th>
                          <th>Rating</th>
                          <th>Feedback</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ratings.map(rating => (
                          <tr key={rating.id}>
                            <td>
                              <strong>{rating.course_name}</strong>
                              <br />
                              <small className="text-muted">{rating.course_code}</small>
                            </td>
                            <td>
                              <small>{new Date(rating.created_at).toLocaleDateString()}</small>
                            </td>
                            <td>
                              <Badge bg={getRatingColor(rating.rating_value)} className="fs-6">
                                {rating.rating_value}/5 {renderStars(rating.rating_value)}
                              </Badge>
                            </td>
                            <td>
                              {rating.feedback ? (
                                <div className="bg-light p-2 rounded">
                                  <small>"{rating.feedback}"</small>
                                </div>
                              ) : (
                                <small className="text-muted">No feedback</small>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
          <Col md={4}>
            <Card className="border-0 shadow-lg h-100">
              <Card.Header className="bg-info text-white py-3">
                <h5 className="mb-0 fw-bold">📊 Performance Summary</h5>
              </Card.Header>
              <Card.Body className="text-center">
                <div className="mb-4">
                  <div className="display-4 fw-bold text-primary mb-2">
                    {calculateAverageRating(ratings)}
                  </div>
                  <div className="fs-2 mb-2">
                    {renderStars(parseFloat(calculateAverageRating(ratings)))}
                  </div>
                  <p className="text-muted mb-0">Overall Rating</p>
                  <small className="text-muted fw-bold">
                    {getRatingText(parseFloat(calculateAverageRating(ratings)))}
                  </small>
                </div>
                
                <div className="mb-4">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <strong>Total Ratings:</strong>
                    <Badge bg="primary" className="fs-6">{ratings.length}</Badge>
                  </div>
                </div>

                <div>
                  <strong className="mb-3 d-block">Rating Distribution:</strong>
                  {[5, 4, 3, 2, 1].map(stars => {
                    const count = ratings.filter(r => Math.round(r.rating_value) === stars).length;
                    const percentage = ratings.length > 0 ? (count / ratings.length) * 100 : 0;
                    return (
                      <div key={stars} className="d-flex align-items-center mb-2">
                        <small className="me-2 fw-bold" style={{ width: '30px' }}>
                          {stars}⭐
                        </small>
                        <ProgressBar 
                          now={percentage} 
                          variant={getRatingColor(stars)}
                          style={{ flex: 1, height: '12px' }}
                          className="rounded-pill"
                        />
                        <small className="ms-2 fw-bold" style={{ width: '50px', textAlign: 'right' }}>
                          {count} ({percentage.toFixed(0)}%)
                        </small>
                      </div>
                    );
                  })}
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {(user.role === 'principal_lecturer' || user.role === 'program_leader') && (
        <Row className="mt-4">
          <Col>
            <Card className="border-0 shadow-lg">
              <Card.Header className="bg-warning text-dark py-3">
                <h5 className="mb-0 fw-bold">📋 Lecturer Performance Analytics</h5>
              </Card.Header>
              <Card.Body>
                {Object.keys(getLecturerRatings()).length === 0 ? (
                  <div className="text-center py-5">
                    <div className="text-muted mb-3" style={{ fontSize: '4rem' }}>📊</div>
                    <h5 className="text-muted">No rating data available</h5>
                    <p className="text-muted">Rating data will appear here once students start rating lectures</p>
                  </div>
                ) : (
                  <div className="table-responsive">
                    <Table hover>
                      <thead className="table-light">
                        <tr>
                          <th>Lecturer</th>
                          <th>Ratings</th>
                          <th>Avg Rating</th>
                          <th>Performance</th>
                          <th>Courses</th>
                          <th>Score</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Object.entries(getLecturerRatings()).map(([lecturer, lecturerRatings]) => {
                          const avgRating = calculateAverageRating(lecturerRatings);
                          const courses = [...new Set(lecturerRatings.map(r => r.course_name))];
                          return (
                            <tr key={lecturer}>
                              <td>
                                <strong className="text-primary">{lecturer}</strong>
                              </td>
                              <td>
                                <Badge bg="primary" className="fs-6">
                                  {lecturerRatings.length}
                                </Badge>
                              </td>
                              <td>
                                <Badge bg={getRatingColor(avgRating)} className="fs-6">
                                  {avgRating}/5
                                </Badge>
                              </td>
                              <td>
                                <strong className={`text-${getRatingColor(avgRating)}`}>
                                  {getRatingText(parseFloat(avgRating))}
                                </strong>
                              </td>
                              <td>
                                <Badge bg="secondary" className="fs-6">
                                  {courses.length} courses
                                </Badge>
                              </td>
                              <td>
                                <ProgressBar 
                                  now={(avgRating / 5) * 100} 
                                  variant={getRatingColor(avgRating)}
                                  style={{ height: '15px' }}
                                  className="rounded-pill"
                                />
                                <small className="text-muted d-block text-center mt-1">
                                  {(avgRating / 5 * 100).toFixed(0)}%
                                </small>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </Table>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      <Modal show={showRatingModal} onHide={() => setShowRatingModal(false)} size="lg" centered>
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title className="fw-bold">
            ⭐ Rate This Lecture
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleRatingSubmit}>
          <Modal.Body>
            {selectedLecture && (
              <Card className="mb-4 border-0 bg-light">
                <Card.Body>
                  <h6 className="text-primary fw-bold">{selectedLecture.course_name} - {selectedLecture.course_code}</h6>
                  <div className="row text-muted small">
                    <div className="col-md-6">
                      <strong>👨‍🏫 Lecturer:</strong> {selectedLecture.lecturer_name}
                    </div>
                    <div className="col-md-6">
                      <strong>📅 Date:</strong> {new Date(selectedLecture.date_of_lecture).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="mt-2">
                    <strong>📚 Topic:</strong> {selectedLecture.topic_taught}
                  </div>
                </Card.Body>
              </Card>
            )}
            
            <Form.Group className="mb-4">
              <Form.Label className="fw-bold fs-5">Overall Rating</Form.Label>
              <div className="text-center">
                <div className="mb-3">
                  {[1, 2, 3, 4, 5].map(star => (
                    <Button
                      key={star}
                      type="button"
                      variant={ratingForm.rating_value >= star ? "warning" : "outline-warning"}
                      onClick={() => setRatingForm(prev => ({ ...prev, rating_value: star }))}
                      className="rounded-circle mx-1"
                      style={{ width: '50px', height: '50px', fontSize: '1.5rem' }}
                    >
                      ⭐
                    </Button>
                  ))}
                </div>
                <div className="fw-bold text-primary fs-4">
                  {ratingForm.rating_value}/5 - {getRatingText(ratingForm.rating_value)}
                </div>
              </div>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="fw-bold fs-5">
                💭 Additional Comments & Suggestions
              </Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                placeholder="Share your detailed feedback, suggestions for improvement, or what you particularly enjoyed..."
                value={ratingForm.feedback}
                onChange={(e) => setRatingForm(prev => ({ ...prev, feedback: e.target.value }))}
                className="border-2 fs-6"
              />
              <Form.Text className="text-muted">
                Your constructive feedback helps improve the learning experience for everyone. 🌟
              </Form.Text>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setShowRatingModal(false)}>
              ❌ Cancel
            </Button>
            <Button variant="primary" type="submit" className="px-4 fw-bold">
              ⭐ Submit Rating
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default Rating;