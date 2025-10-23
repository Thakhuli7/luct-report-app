import React, { useState } from 'react';
import { Container, Row, Col, Card, Table, Button, Badge, Alert, Modal, Form } from 'react-bootstrap';

const PrincipalLecturerSidebar = ({ activeView, onViewChange }) => {
  const menuItems = [
    { key: 'courses', label: 'Courses', icon: '📚' },
    { key: 'reports', label: 'Reports', icon: '📋' },
    { key: 'monitoring', label: 'Monitoring', icon: '📊' },
    { key: 'rating', label: 'Rating', icon: '⭐' },
  ];

  return (
    <div className="sidebar" style={{background: '#2c3e50', color: 'white', height: '100vh', width: '250px', position: 'fixed'}}>
      <div className="sidebar-header" style={{padding: '2rem 1rem', textAlign: 'center', borderBottom: '1px solid #34495e'}}>
        <h4>Principal Lecturer</h4>
        <p>ICT Faculty Oversight</p>
      </div>
      
      <ul className="sidebar-menu" style={{listStyle: 'none', padding: '1rem 0', margin: 0}}>
        {menuItems.map(item => (
          <li key={item.key} style={{margin: 0}}>
            <button
              style={{
                display: 'flex',
                alignItems: 'center',
                width: '100%',
                padding: '1rem 1.5rem',
                background: activeView === item.key ? 'rgba(52, 152, 219, 0.2)' : 'none',
                border: 'none',
                color: activeView === item.key ? 'white' : '#bdc3c7',
                textDecoration: 'none',
                transition: 'all 0.3s ease',
                borderLeft: `4px solid ${activeView === item.key ? '#3498db' : 'transparent'}`,
                fontSize: '1rem',
                cursor: 'pointer'
              }}
              onClick={() => {
                console.log('Clicked:', item.key);
                onViewChange(item.key);
              }}
            >
              <span style={{marginRight: '0.75rem', fontSize: '1.2rem'}}>{item.icon}</span>
              <span style={{fontWeight: 500}}>{item.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

function PrincipalLecturerDashboard() {
  const [activeView, setActiveView] = useState('courses');
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [feedback, setFeedback] = useState('');

  console.log('Current view:', activeView); // Debug log

  const courses = [
    { id: 1, code: 'BIWD2110', name: 'Web Design', lecturer: 'Dr. John Smith', students: 50, status: 'Active' },
    { id: 2, code: 'BISD2101', name: 'Software Development', lecturer: 'Prof. Sarah Johnson', students: 42, status: 'Active' },
  ];

  const lecturers = [
    { id: 1, name: 'Dr. John Smith', email: 'john.smith@luct.ac.ls', courses: ['BIWD2110'], status: 'Active' },
    { id: 2, name: 'Prof. Sarah Johnson', email: 'sarah.johnson@luct.ac.ls', courses: ['BISD2101'], status: 'Active' },
  ];

  const [reports, setReports] = useState([
    { id: 1, course: 'Web Design - BIWD2110', lecturer: 'Dr. John Smith', week: 'Week 6', date: '2024-01-15', studentsPresent: 45, totalStudents: 50, topic: 'React Components', status: 'submitted', hasFeedback: false, feedback: '' },
  ]);

  const handleViewChange = (view) => {
    console.log('Changing view to:', view);
    setActiveView(view);
  };

  const handleAddFeedback = (report) => {
    setSelectedReport(report);
    setFeedback(report.feedback || '');
    setShowFeedbackModal(true);
  };

  const handleSubmitFeedback = () => {
    const updatedReports = reports.map(report => 
      report.id === selectedReport.id 
        ? { ...report, hasFeedback: true, feedback: feedback }
        : report
    );
    setReports(updatedReports);
    setShowFeedbackModal(false);
    alert('Feedback submitted successfully!');
  };

  const renderCoursesView = () => {
    console.log('Rendering courses view');
    return (
      <div style={{padding: '2rem', background: '#f8f9fa', minHeight: '100vh'}}>
        <div style={{marginBottom: '2rem'}}>
          <h2 style={{color: '#2c3e50', marginBottom: '0.5rem'}}>📚 Courses & Lecturers</h2>
          <p style={{color: '#6c757d', margin: 0}}>All courses and lecturers under ICT Faculty</p>
        </div>
        
        <Row>
          <Col md={6}>
            <Card className="mb-4" style={{border: 'none', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)'}}>
              <Card.Header style={{background: '#007bff', color: 'white'}}><h5 className="mb-0">📚 Courses</h5></Card.Header>
              <Card.Body>
                <Table responsive hover>
                  <thead><tr><th>Course</th><th>Lecturer</th><th>Students</th></tr></thead>
                  <tbody>
                    {courses.map(course => (
                      <tr key={course.id}>
                        <td><strong>{course.code}</strong><br/><small>{course.name}</small></td>
                        <td>{course.lecturer}</td>
                        <td>{course.students}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          </Col>
          <Col md={6}>
            <Card style={{border: 'none', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)'}}>
              <Card.Header style={{background: '#28a745', color: 'white'}}><h5 className="mb-0">👨‍🏫 Lecturers</h5></Card.Header>
              <Card.Body>
                <Table responsive hover>
                  <thead><tr><th>Name</th><th>Email</th><th>Status</th></tr></thead>
                  <tbody>
                    {lecturers.map(lecturer => (
                      <tr key={lecturer.id}>
                        <td><strong>{lecturer.name}</strong></td>
                        <td>{lecturer.email}</td>
                        <td><Badge bg="success">{lecturer.status}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </div>
    );
  };

  const renderReportsView = () => {
    console.log('Rendering reports view');
    return (
      <div style={{padding: '2rem', background: '#f8f9fa', minHeight: '100vh'}}>
        <div style={{marginBottom: '2rem'}}>
          <h2 style={{color: '#2c3e50', marginBottom: '0.5rem'}}>📋 Lecture Reports</h2>
          <p style={{color: '#6c757d', margin: 0}}>Review reports and provide feedback</p>
        </div>
        
        <Card style={{border: 'none', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)'}}>
          <Card.Body>
            <Table responsive hover>
              <thead style={{background: '#343a40', color: 'white'}}>
                <tr>
                  <th>Course</th>
                  <th>Lecturer</th>
                  <th>Week</th>
                  <th>Attendance</th>
                  <th>Topic</th>
                  <th>Feedback</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports.map(report => (
                  <tr key={report.id}>
                    <td>{report.course}</td>
                    <td>{report.lecturer}</td>
                    <td>{report.week}</td>
                    <td>{report.studentsPresent}/{report.totalStudents}</td>
                    <td>{report.topic}</td>
                    <td>
                      {report.hasFeedback ? 
                        <Badge bg="success">Provided</Badge> : 
                        <Badge bg="warning">Pending</Badge>
                      }
                    </td>
                    <td>
                      <Button 
                        size="sm" 
                        onClick={() => handleAddFeedback(report)}
                      >
                        {report.hasFeedback ? 'View/Edit' : 'Add Feedback'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      </div>
    );
  };

  const renderMonitoringView = () => {
    console.log('Rendering monitoring view');
    return (
      <div style={{padding: '2rem', background: '#f8f9fa', minHeight: '100vh'}}>
        <div style={{marginBottom: '2rem'}}>
          <h2 style={{color: '#2c3e50', marginBottom: '0.5rem'}}>📊 Faculty Monitoring</h2>
          <p style={{color: '#6c757d', margin: 0}}>ICT Faculty performance overview</p>
        </div>
        
        <Row>
          {[
            { icon: '📚', value: '12', label: 'Total Courses', color: 'primary' },
            { icon: '👨‍🏫', value: '8', label: 'Active Lecturers', color: 'success' },
            { icon: '📋', value: '45', label: 'Reports Submitted', color: 'info' },
            { icon: '⭐', value: '4.3/5', label: 'Avg Rating', color: 'warning' },
          ].map((stat, index) => (
            <Col md={3} key={index} className="mb-3">
              <Card className="text-center" style={{border: `2px solid var(--bs-${stat.color})`}}>
                <Card.Body>
                  <div style={{fontSize: '2rem'}}>{stat.icon}</div>
                  <h3 style={{color: `var(--bs-${stat.color})`}}>{stat.value}</h3>
                  <p className="text-muted">{stat.label}</p>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </div>
    );
  };

  const renderRatingView = () => {
    console.log('Rendering rating view');
    return (
      <div style={{padding: '2rem', background: '#f8f9fa', minHeight: '100vh'}}>
        <div style={{marginBottom: '2rem'}}>
          <h2 style={{color: '#2c3e50', marginBottom: '0.5rem'}}>⭐ Faculty Ratings</h2>
          <p style={{color: '#6c757d', margin: 0}}>Student ratings and feedback</p>
        </div>
        
        <Card style={{border: 'none', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)'}}>
          <Card.Body>
            <div className="text-center mb-4">
              <h1 style={{fontSize: '4rem', color: '#2c3e50'}}>4.3</h1>
              <div style={{fontSize: '2rem', color: '#ffc107'}}>★★★★☆</div>
              <p className="text-muted">Average Faculty Rating</p>
            </div>
            <Alert variant="info" className="text-center">
              Student ratings are collected at the end of each semester.
            </Alert>
          </Card.Body>
        </Card>
      </div>
    );
  };

  const renderCurrentView = () => {
    console.log('renderCurrentView called with:', activeView);
    switch (activeView) {
      case 'courses':
        return renderCoursesView();
      case 'reports':
        return renderReportsView();
      case 'monitoring':
        return renderMonitoringView();
      case 'rating':
        return renderRatingView();
      default:
        console.log('Default case - rendering courses');
        return renderCoursesView();
    }
  };

  return (
    <Container fluid style={{minHeight: '100vh', background: '#f8f9fa'}}>
      <Row className="g-0">
        {/* Sidebar */}
        <Col xs={12} md={3} lg={2} style={{padding: 0}}>
          <PrincipalLecturerSidebar activeView={activeView} onViewChange={handleViewChange} />
        </Col>

        {/* Main Content */}
        <Col xs={12} md={9} lg={10} style={{marginLeft: '250px'}}>
          {renderCurrentView()}
          
          <Modal show={showFeedbackModal} onHide={() => setShowFeedbackModal(false)}>
            <Modal.Header closeButton>
              <Modal.Title>Provide Feedback</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              {selectedReport && (
                <>
                  <p><strong>Course:</strong> {selectedReport.course}</p>
                  <p><strong>Lecturer:</strong> {selectedReport.lecturer}</p>
                  <Form.Group>
                    <Form.Label>Feedback:</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={4}
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      placeholder="Enter your feedback..."
                    />
                  </Form.Group>
                </>
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowFeedbackModal(false)}>Cancel</Button>
              <Button variant="primary" onClick={handleSubmitFeedback}>Submit Feedback</Button>
            </Modal.Footer>
          </Modal>
        </Col>
      </Row>
    </Container>
  );
}

export default PrincipalLecturerDashboard;