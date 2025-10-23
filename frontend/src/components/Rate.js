import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { useAuth } from '../contexts/AuthContext';

function Rating() {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [ratingForm, setRatingForm] = useState({
    lecture_id: '',
    rating_value: '',
    feedback: ''
  });

  // Fetch available lectures/reports for rating
  const fetchReports = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/reports', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setReports(data);
      } else {
        console.error('Failed to fetch reports');
      }
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    console.log('📝 Submitting rating:', ratingForm);

    try {
      const token = localStorage.getItem('token');
      
      if (!token) {
        setError('Please login again');
        return;
      }

      const ratingData = {
        lecture_id: parseInt(ratingForm.lecture_id),
        rating_value: parseInt(ratingForm.rating_value),
        feedback: ratingForm.feedback
      };

      console.log('🚀 Sending rating data:', ratingData);

      const response = await fetch('http://localhost:5000/api/ratings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(ratingData)
      });

      console.log('📡 Rating response status:', response.status);

      if (response.ok) {
        const result = await response.json();
        console.log('✅ Rating submitted successfully:', result);
        setSuccess('Rating submitted successfully!');
        setRatingForm({
          lecture_id: '',
          rating_value: '',
          feedback: ''
        });
      } else {
        const errorData = await response.json();
        console.error('❌ Failed to submit rating:', errorData);
        setError(errorData.message || 'Failed to submit rating. Please try again.');
      }
    } catch (error) {
      console.error('🚨 Network error:', error);
      setError('Network error: ' + error.message);
    } finally {
      setSubmitting(false);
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
      <Row className="justify-content-center">
        <Col md={8}>
          <Card className="shadow-sm">
            <Card.Header className="bg-primary text-white">
              <h3 className="mb-0">⭐ Rate Your Lectures</h3>
            </Card.Header>
            <Card.Body>
              <p className="text-muted">
                Welcome, {user?.name}! Provide feedback and ratings for your lectures.
              </p>

              {error && <Alert variant="danger">{error}</Alert>}
              {success && <Alert variant="success">{success}</Alert>}

              <Form onSubmit={handleSubmit}>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Select Lecture *</Form.Label>
                      <Form.Select
                        value={ratingForm.lecture_id}
                        onChange={(e) => setRatingForm({...ratingForm, lecture_id: e.target.value})}
                        required
                      >
                        <option value="">Choose a lecture...</option>
                        {reports.map((report) => (
                          <option key={report.id} value={report.id}>
                            {report.course_name} - {report.lecturer_name} ({report.date_of_lecture})
                          </option>
                        ))}
                      </Form.Select>
                      <Form.Text className="text-muted">
                        Select the lecture you want to rate
                      </Form.Text>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Rating *</Form.Label>
                      <Form.Select
                        value={ratingForm.rating_value}
                        onChange={(e) => setRatingForm({...ratingForm, rating_value: e.target.value})}
                        required
                      >
                        <option value="">Select rating...</option>
                        <option value="5">★★★★★ - Excellent</option>
                        <option value="4">★★★★☆ - Very Good</option>
                        <option value="3">★★★☆☆ - Good</option>
                        <option value="2">★★☆☆☆ - Fair</option>
                        <option value="1">★☆☆☆☆ - Poor</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-3">
                  <Form.Label>Feedback</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    value={ratingForm.feedback}
                    onChange={(e) => setRatingForm({...ratingForm, feedback: e.target.value})}
                    placeholder="Share your thoughts about the lecture (optional)"
                  />
                </Form.Group>

                <div className="d-grid">
                  <Button 
                    variant="primary" 
                    type="submit" 
                    disabled={submitting}
                    size="lg"
                  >
                    {submitting ? 'Submitting Rating...' : 'Submit Rating'}
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Display existing ratings */}
      <Row className="mt-4">
        <Col>
          <Card>
            <Card.Header>
              <h5 className="mb-0">My Previous Ratings</h5>
            </Card.Header>
            <Card.Body>
              <p className="text-muted">
                Your rating history will appear here after you submit ratings.
              </p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default Rating;