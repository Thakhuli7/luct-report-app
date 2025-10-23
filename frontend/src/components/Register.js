import React, { useState } from 'react';
import { Form, Button, Card, Container, Row, Col, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student',
    faculty: '',
    staffId: '',
    studentId: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [validated, setValidated] = useState(false);
  const { register, loading } = useAuth();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    
    setError('');
    setSuccess('');
    setValidated(true);

    // Basic validation
    if (!form.checkValidity()) {
      e.stopPropagation();
      setError('Please fill in all required fields correctly.');
      return;
    }

    // Custom validation
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    // Role-specific validation
    if ((formData.role === 'lecturer' || formData.role === 'principal_lecturer' || formData.role === 'program_leader') && !formData.staffId) {
      setError('Staff ID is required for staff roles');
      return;
    }

    if (formData.role === 'student' && !formData.studentId) {
      setError('Student ID is required for students');
      return;
    }

    if (!formData.faculty) {
      setError('Please select a faculty');
      return;
    }

    console.log('🔄 Starting registration process...');

    try {
  // Send all required fields for registration
  const { name, email, password, role, faculty, studentId } = formData;
  const result = await register(name, email, password, role, faculty, studentId);
      if (result.success) {
        setSuccess('Registration successful! You are now logged in.');
        // Let the AuthContext handle the navigation automatically
      } else {
        setError(result.message || 'Registration failed. Please try again.');
      }
    } catch (err) {
      console.error('Registration error:', err);
      setError('Registration failed. Please try again.');
    }
  };

  return (
    <Container className="d-flex align-items-center justify-content-center" style={{ minHeight: '100vh' }}>
      <Row className="w-100">
        <Col xs={12} sm={10} md={8} lg={6} className="mx-auto">
          <Card>
            <Card.Body>
              <h2 className="text-center mb-4">Register - LUCT Reporting System</h2>
              {error && <Alert variant="danger">{error}</Alert>}
              {success && <Alert variant="success">{success}</Alert>}
              
              <Form noValidate validated={validated} onSubmit={handleSubmit}>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Full Name *</Form.Label>
                      <Form.Control
                        type="text"
                        name="name"
                        placeholder="Enter your full name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        minLength="2"
                      />
                      <Form.Control.Feedback type="invalid">
                        Please provide a valid name.
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Email *</Form.Label>
                      <Form.Control
                        type="email"
                        name="email"
                        placeholder="Enter your email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                      <Form.Control.Feedback type="invalid">
                        Please provide a valid email.
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Password *</Form.Label>
                      <Form.Control
                        type="password"
                        name="password"
                        placeholder="Enter password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        minLength="6"
                      />
                      <Form.Control.Feedback type="invalid">
                        Password must be at least 6 characters.
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Confirm Password *</Form.Label>
                      <Form.Control
                        type="password"
                        name="confirmPassword"
                        placeholder="Confirm password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                        minLength="6"
                      />
                      <Form.Control.Feedback type="invalid">
                        Please confirm your password.
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Role *</Form.Label>
                      <Form.Select 
                        name="role"
                        value={formData.role}
                        onChange={handleChange}
                        required
                      >
                        <option value="student">Student</option>
                        <option value="lecturer">Lecturer</option>
                        <option value="principal_lecturer">Principal Lecturer</option>
                        <option value="program_leader">Program Leader</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Faculty *</Form.Label>
                      <Form.Select 
                        name="faculty"
                        value={formData.faculty}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Select Faculty</option>
                        <option value="Faculty of Information Communication Technology">Faculty of ICT</option>
                        <option value="Faculty of Business">Faculty of Business</option>
                        <option value="Faculty of Engineering">Faculty of Engineering</option>
                      </Form.Select>
                      {validated && !formData.faculty && (
                        <div className="invalid-feedback d-block">
                          Please select a faculty.
                        </div>
                      )}
                    </Form.Group>
                  </Col>
                </Row>

                {/* Conditional fields based on role */}
                {(formData.role === 'lecturer' || formData.role === 'principal_lecturer' || formData.role === 'program_leader') && (
                  <Form.Group className="mb-3">
                    <Form.Label>Staff ID *</Form.Label>
                    <Form.Control
                      type="text"
                      name="staffId"
                      placeholder="Enter staff ID"
                      value={formData.staffId}
                      onChange={handleChange}
                      required
                    />
                    <Form.Control.Feedback type="invalid">
                      Staff ID is required.
                    </Form.Control.Feedback>
                  </Form.Group>
                )}

                {formData.role === 'student' && (
                  <Form.Group className="mb-3">
                    <Form.Label>Student ID *</Form.Label>
                    <Form.Control
                      type="text"
                      name="studentId"
                      placeholder="Enter student ID"
                      value={formData.studentId}
                      onChange={handleChange}
                      required
                    />
                    <Form.Control.Feedback type="invalid">
                      Student ID is required.
                    </Form.Control.Feedback>
                  </Form.Group>
                )}

                <Form.Group className="mb-3">
                  <Form.Check
                    type="checkbox"
                    label="I agree to the terms and conditions"
                    required
                    feedback="You must agree before submitting."
                  />
                </Form.Group>

                <div className="d-grid">
                  <Button 
                    variant="primary" 
                    type="submit" 
                    disabled={loading}
                  >
                    {loading ? 'Registering...' : 'Register'}
                  </Button>
                </div>
              </Form>

              <div className="text-center mt-3">
                <p>
                  Already have an account? <Link to="/login">Login here</Link>
                </p>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default Register;