import React, { useState } from 'react';
import { Container, Row, Col, Card, Table, Button, Form, Badge, Alert } from 'react-bootstrap';
import { useAuth } from '../contexts/AuthContext';
import './LecturerDashboard.css';

// Sidebar Component
const LecturerSidebar = ({ activeView, onViewChange }) => {
  const menuItems = [
    { key: 'classes', label: 'Classes', icon: '🏫' },
    { key: 'reports', label: 'Reports', icon: '📋' },
    { key: 'monitoring', label: 'Monitoring', icon: '📊' },
    { key: 'rating', label: 'Rating', icon: '⭐' },
  ];

  return (
    <div className="lecturer-sidebar">
      <div className="sidebar-header">
        <h4>LUCT Lecturer Portal</h4>
        <p>Teaching Dashboard</p>
      </div>
      
      <ul className="sidebar-menu">
        {menuItems.map(item => (
          <li key={item.key}>
            <button
              className={`sidebar-btn ${activeView === item.key ? 'active' : ''}`}
              onClick={() => onViewChange(item.key)}
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span className="sidebar-label">{item.label}</span>
            </button>
          </li>
        ))}
      </ul>
      
      <div className="sidebar-footer">
        <div className="user-info">
          <strong>Lecturer Account</strong>
          <small>Manage your classes and reports</small>
        </div>
      </div>
    </div>
  );
};

// Main Dashboard Component
function LecturerDashboard() {
  const { user, logout } = useAuth();
  const [activeView, setActiveView] = useState('classes');
  const [selectedClass, setSelectedClass] = useState(null);
  const [reports, setReports] = useState([
    {
      id: 1,
      class: 'Web Design - BIWD2110',
      week: 'Week 6',
      date: '2025-01-15',
      studentsPresent: 45,
      totalStudents: 50,
      topic: 'React Components & Props',
      status: 'submitted'
    },
     {
      id: 2,
      class: 'Software Development - BISD2101',
      week: 'Week 6',
      date: '2025-01-16',
      studentsPresent: 38,
      totalStudents: 42,
      topic: 'Database Design Principles',
      status: 'draft'
    },
  ]);

  const [classes, setClasses] = useState([
    {
      id: 3,
      code: 'BIWDv6117',
      name: 'calculs 2',
      schedule: 'Mon, Wed 08:00-10:00',
      venue: 'Lab 301',
      enrolled: 50,
      semester: 'Semester 1, 2025'
    },
    {
      id: 4,
      code: 'BISD2101',
      name: 'Data communication',
      schedule: 'Tue, Thu 10:00-12:00',
      venue: 'Lab 302',
      enrolled: 42,
      semester: 'Semester 1, 2025'
    },
    {
      id: 5,
      code: 'BIMD2105',
      name: 'Database Systems',
      schedule: 'Fri 14:00-17:00',
      venue: 'Lab 303',
      enrolled: 35,
      semester: 'Semester 1, 2024'
    },
    {
      id: 5,
      code: 'BIMD2105',
      name: 'Database Systems',
      schedule: 'Fri 14:00-17:00',
      venue: 'Lab 303',
      enrolled: 35,
      semester: 'Semester 1, 2024'
    },
  ]);

  const [monitoringData, setMonitoringData] = useState({
    attendance: 92,
    submissions: 85,
    averageRating: 4.2,
    pendingTasks: 3
  });

  const [ratings, setRatings] = useState([
    {
      id: 1,
      class: 'Web Design - BIWD2110',
      rating: 4.5,
      comments: 'Excellent teaching methodology',
      date: '2025-01-10',
      student: 'Anonymous'
    },
    {
      id: 2,
      class: 'Software Development - BISD2101',
      rating: 4.0,
      comments: 'Clear explanations and good examples',
      date: '2025-01-12',
      student: 'Anonymous'
    }
  ]);

  const [newReport, setNewReport] = useState({
    classId: '',
    week: '',
    date: '',
    topic: '',
    studentsPresent: '',
    learningOutcomes: '',
    recommendations: ''
  });

  // Handle view changes
  const handleViewChange = (view) => {
    setActiveView(view);
    setSelectedClass(null);
  };

  // Handle class selection
  const handleClassSelect = (classItem) => {
    setSelectedClass(classItem);
    setActiveView('reports');
  };

  // Handle report submission
  const handleSubmitReport = (e) => {
    e.preventDefault();
    const report = {
      id: reports.length + 1,
      class: classes.find(c => c.id === parseInt(newReport.classId))?.name,
      week: newReport.week,
      date: newReport.date,
      studentsPresent: parseInt(newReport.studentsPresent),
      totalStudents: classes.find(c => c.id === parseInt(newReport.classId))?.enrolled,
      topic: newReport.topic,
      status: 'submitted'
    };
    
    setReports([report, ...reports]);
    setNewReport({
      classId: '',
      week: '',
      date: '',
      topic: '',
      studentsPresent: '',
      learningOutcomes: '',
      recommendations: ''
    });
    
    alert('Report submitted successfully!');
  };

  // Render Classes View
  const renderClassesView = () => (
    <div className="view-container">
      <div className="view-header">
        <h2>My Classes</h2>
        <p>Manage your assigned courses and teaching schedule</p>
      </div>
      
      <Row>
        {classes.map(classItem => (
          <Col md={6} lg={4} key={classItem.id} className="mb-4">
            <Card className="class-card h-100">
              <Card.Body>
                <div className="class-header">
                  <Badge bg="primary" className="class-code">{classItem.code}</Badge>
                  <Badge bg="success">{classItem.enrolled} Students</Badge>
                </div>
                <Card.Title className="mt-3">{classItem.name}</Card.Title>
                <Card.Text>
                  <strong>Schedule:</strong> {classItem.schedule}<br/>
                  <strong>Venue:</strong> {classItem.venue}<br/>
                  <strong>Semester:</strong> {classItem.semester}
                </Card.Text>
              </Card.Body>
              <Card.Footer>
                <Button 
                  variant="primary" 
                  onClick={() => handleClassSelect(classItem)}
                  className="w-100"
                >
                  View Reports
                </Button>
              </Card.Footer>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );

  // Render Reports View
  const renderReportsView = () => (
    <div className="view-container">
      <div className="view-header">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h2>Lecture Reports</h2>
            <p>{selectedClass ? `Reports for ${selectedClass.name}` : 'All submitted reports'}</p>
          </div>
          <Button 
            variant="success" 
            onClick={() => setActiveView('new-report')}
          >
            + New Report
          </Button>
        </div>
      </div>

      <Card>
        <Card.Body>
          <Table responsive hover className="reports-table">
            <thead>
              <tr>
                <th>Class</th>
                <th>Week</th>
                <th>Date</th>
                <th>Attendance</th>
                <th>Topic</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports
                .filter(report => !selectedClass || report.class.includes(selectedClass.code))
                .map(report => (
                  <tr key={report.id}>
                    <td>
                      <strong>{report.class}</strong>
                    </td>
                    <td>{report.week}</td>
                    <td>{report.date}</td>
                    <td>
                      <span className="attendance-badge">
                        {report.studentsPresent}/{report.totalStudents}
                      </span>
                    </td>
                    <td className="topic-cell">
                      {report.topic}
                    </td>
                    <td>
                      <Badge 
                        bg={report.status === 'submitted' ? 'success' : 'warning'}
                      >
                        {report.status}
                      </Badge>
                    </td>
                    <td>
                      <Button variant="outline-primary" size="sm">
                        View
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

  // Render New Report View
  const renderNewReportView = () => (
    <div className="view-container">
      <div className="view-header">
        <h2>Create New Report</h2>
        <p>Submit a new lecture report</p>
      </div>

      <Card>
        <Card.Body>
          <Form onSubmit={handleSubmitReport}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Select Class *</Form.Label>
                  <Form.Select 
                    value={newReport.classId}
                    onChange={(e) => setNewReport({...newReport, classId: e.target.value})}
                    required
                  >
                    <option value="">Choose a class...</option>
                    {classes.map(classItem => (
                      <option key={classItem.id} value={classItem.id}>
                        {classItem.code} - {classItem.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Week of Reporting *</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="e.g., Week 6"
                    value={newReport.week}
                    onChange={(e) => setNewReport({...newReport, week: e.target.value})}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Date of Lecture *</Form.Label>
                  <Form.Control
                    type="date"
                    value={newReport.date}
                    onChange={(e) => setNewReport({...newReport, date: e.target.value})}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Students Present *</Form.Label>
                  <Form.Control
                    type="number"
                    placeholder="Number of students present"
                    value={newReport.studentsPresent}
                    onChange={(e) => setNewReport({...newReport, studentsPresent: e.target.value})}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Topic Taught *</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Describe the topic covered in this lecture..."
                value={newReport.topic}
                onChange={(e) => setNewReport({...newReport, topic: e.target.value})}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Learning Outcomes</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="What were the key learning outcomes?"
                value={newReport.learningOutcomes}
                onChange={(e) => setNewReport({...newReport, learningOutcomes: e.target.value})}
              />
            </Form.Group>

            <Form.Group className="mb-4">
              <Form.Label>Recommendations</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Any recommendations or follow-up actions..."
                value={newReport.recommendations}
                onChange={(e) => setNewReport({...newReport, recommendations: e.target.value})}
              />
            </Form.Group>

            <div className="d-flex gap-2">
              <Button variant="primary" type="submit">
                Submit Report
              </Button>
              <Button 
                variant="outline-secondary" 
                onClick={() => setActiveView('reports')}
              >
                Cancel
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );

  // Render Monitoring View
  const renderMonitoringView = () => (
    <div className="view-container">
      <div className="view-header">
        <h2>Performance Monitoring</h2>
        <p>Track your teaching performance and analytics</p>
      </div>

      <Row className="mb-4">
        <Col md={3}>
          <Card className="stat-card">
            <Card.Body className="text-center">
              <div className="stat-icon">📊</div>
              <h3>{monitoringData.attendance}%</h3>
              <p>Average Attendance</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="stat-card">
            <Card.Body className="text-center">
              <div className="stat-icon">📝</div>
              <h3>{monitoringData.submissions}%</h3>
              <p>Report Submissions</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="stat-card">
            <Card.Body className="text-center">
              <div className="stat-icon">⭐</div>
              <h3>{monitoringData.averageRating}/5</h3>
              <p>Average Rating</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="stat-card">
            <Card.Body className="text-center">
              <div className="stat-icon">⏰</div>
              <h3>{monitoringData.pendingTasks}</h3>
              <p>Pending Tasks</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col md={6}>
          <Card>
            <Card.Body>
              <Card.Title>Recent Activity</Card.Title>
              <div className="activity-list">
                <div className="activity-item">
                  <div className="activity-icon">📋</div>
                  <div className="activity-content">
                    <strong>Report Submitted</strong>
                    <small>Web Design - Week 6</small>
                  </div>
                  <div className="activity-time">2 hours ago</div>
                </div>
                <div className="activity-item">
                  <div className="activity-icon">👥</div>
                  <div className="activity-content">
                    <strong>Class Conducted</strong>
                    <small>Software Development</small>
                  </div>
                  <div className="activity-time">1 day ago</div>
                </div>
                <div className="activity-item">
                  <div className="activity-icon">⭐</div>
                  <div className="activity-content">
                    <strong>New Rating Received</strong>
                    <small>Database Systems - 4.5 stars</small>
                  </div>
                  <div className="activity-time">2 days ago</div>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card>
            <Card.Body>
              <Card.Title>Upcoming Deadlines</Card.Title>
              <div className="deadline-list">
                <div className="deadline-item urgent">
                  <div className="deadline-content">
                    <strong>Weekly Report - Web Design</strong>
                    <small>Due: Tomorrow</small>
                  </div>
                </div>
                <div className="deadline-item">
                  <div className="deadline-content">
                    <strong>Student Evaluation</strong>
                    <small>Due: 3 days</small>
                  </div>
                </div>
                <div className="deadline-item">
                  <div className="deadline-content">
                    <strong>Course Materials Update</strong>
                    <small>Due: 1 week</small>
                  </div>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );

  // Render Rating View
  const renderRatingView = () => (
    <div className="view-container">
      <div className="view-header">
        <h2>Student Ratings & Feedback</h2>
        <p>View feedback from your students</p>
      </div>

      <Row className="mb-4">
        <Col md={8}>
          <Card>
            <Card.Body>
              <Card.Title>Recent Ratings</Card.Title>
              {ratings.length > 0 ? (
                ratings.map(rating => (
                  <div key={rating.id} className="rating-item mb-3 p-3 border rounded">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <div>
                        <strong>{rating.class}</strong>
                        <div className="star-rating">
                          {'★'.repeat(Math.floor(rating.rating))}
                          {'☆'.repeat(5 - Math.floor(rating.rating))}
                          <span className="ms-2 text-muted">({rating.rating})</span>
                        </div>
                      </div>
                      <small className="text-muted">{rating.date}</small>
                    </div>
                    <p className="mb-1">{rating.comments}</p>
                    <small className="text-muted">- {rating.student}</small>
                  </div>
                ))
              ) : (
                <Alert variant="info">
                  No ratings received yet. Ratings will appear here once students provide feedback.
                </Alert>
              )}
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card>
            <Card.Body>
              <Card.Title>Rating Summary</Card.Title>
              <div className="text-center">
                <div className="average-rating">
                  <h1>4.2</h1>
                  <div className="stars-large">
                    ★★★★☆
                  </div>
                  <p>Average Rating</p>
                </div>
                <div className="rating-breakdown">
                  <div className="rating-bar">
                    <span>5 stars</span>
                    <div className="bar-container">
                      <div className="bar-fill" style={{width: '60%'}}></div>
                    </div>
                    <span>60%</span>
                  </div>
                  <div className="rating-bar">
                    <span>4 stars</span>
                    <div className="bar-container">
                      <div className="bar-fill" style={{width: '30%'}}></div>
                    </div>
                    <span>30%</span>
                  </div>
                  <div className="rating-bar">
                    <span>3 stars</span>
                    <div className="bar-container">
                      <div className="bar-fill" style={{width: '10%'}}></div>
                    </div>
                    <span>10%</span>
                  </div>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );

  // Main render function
  const renderCurrentView = () => {
    switch (activeView) {
      case 'classes':
        return renderClassesView();
      case 'reports':
        return renderReportsView();
      case 'new-report':
        return renderNewReportView();
      case 'monitoring':
        return renderMonitoringView();
      case 'rating':
        return renderRatingView();
      default:
        return renderClassesView();
    }
  };

  return (
    <Container fluid className="lecturer-dashboard">
      <Row className="g-0">
        {/* Sidebar */}
        <Col xs={12} md={3} lg={2} className="sidebar-col">
          <LecturerSidebar 
            activeView={activeView}
            onViewChange={handleViewChange}
          />
        </Col>

        {/* Main Content */}
        <Col xs={12} md={9} lg={10} className="main-content-col">
          {renderCurrentView()}
        </Col>
      </Row>
    </Container>
  );
}

export default LecturerDashboard;