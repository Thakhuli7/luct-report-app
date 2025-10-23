import React from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Dashboard.css'; // Make sure to create this CSS file

// Sidebar Component
const Sidebar = ({ currentView, setCurrentView, user, onLogout }) => {
  // Role-based menu items
  const getMenuItems = (role) => {
    const baseItems = [
      { key: 'dashboard', label: 'Dashboard', icon: '📊' },
      { key: 'courses', label: 'Courses', icon: '📚' },
      { key: 'reports', label: 'View Reports', icon: '📋' },
    ];

    if (role === 'lecturer') {
      baseItems.splice(1, 0, { key: 'classes', label: 'Classes', icon: '🏫' });
      baseItems.splice(2, 0, { key: 'monitor', label: 'Monitoring', icon: '👁️' });
      baseItems.splice(3, 0, { key: 'rate', label: 'Rating', icon: '⭐' });
      baseItems.splice(4, 0, { key: 'reports', label: 'Reports', icon: '📋' });
    }

    if (role === 'student') {
      baseItems.push(
        { key: 'monitor', label: 'Monitor', icon: '👁️' },
        { key: 'rate', label: 'Rate', icon: '⭐' }
      );
    }

    if (role === 'principal_lecturer') {
      baseItems.push(
        { key: 'feedback', label: 'Provide Feedback', icon: '💬' }
      );
    }

    if (role === 'program_leader') {
      baseItems.push(
        { key: 'courses', label: 'Manage Courses', icon: '📚' }
      );
    }

    baseItems.push(
      { key: 'profile', label: 'Change Profile', icon: '👤' }
    );

    return baseItems;
  };

  const menuItems = getMenuItems(user?.role);

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h4>LUCT Reporting System</h4>
        <p>{user?.name}</p>
        <small className="text-muted">{user?.role?.replace('_', ' ')}</small>
      </div>
      <ul className="sidebar-menu">
        {menuItems.map(item => (
          <li key={item.key}>
            <button
              type="button"
              className={currentView === item.key ? 'active' : ''}
              onClick={() => setCurrentView(item.key)}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                width: '100%',
                textAlign: 'left',
                cursor: 'pointer'
              }}
            >
              {item.icon} {item.label}
            </button>
          </li>
        ))}
        <li>
          <button
            type="button"
            onClick={onLogout}
            className="logout-link"
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              width: '100%',
              textAlign: 'left',
              cursor: 'pointer',
              color: '#dc3545'
            }}
          >
            🚪 Logout
          </button>
        </li>
      </ul>
    </div>
  );
};

// Main Dashboard Component
function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [currentView, setCurrentView] = React.useState('dashboard');

  // Redirect principal lecturers to their dashboard
  if (user?.role === 'principal_lecturer') {
    return <Navigate to="/principal-dashboard" />;
  }

  // Sidebar navigation handler
  const handleMenuClick = (view) => {
    setCurrentView(view);
  };

  return (
    <Container fluid className="p-0 dashboard-container">
      <Row className="g-0">
        {/* Sidebar Column */}
        <Col xs={12} md={3} lg={2} className="sidebar-col">
          <Sidebar 
            currentView={currentView}
            setCurrentView={handleMenuClick}
            user={user}
            onLogout={logout}
          />
        </Col>

        {/* Main Content Column */}
        <Col xs={12} md={9} lg={10} className="main-content-col">
          <Container className="mt-4">
            <Row>
              <Col>
                {/* Dashboard Overview Cards */}
                {currentView === 'dashboard' && (
                  <Row>
                    {/* Classes Card - for all users */}
                    <Col md={4} className="mb-3">
                      <Card className="h-100 text-center border-0 shadow-sm">
                        <Card.Body>
                          <Card.Title>🏫 Classes</Card.Title>
                          <Card.Text>
                            Manage class information, student attendance, and academic performance tracking.
                          </Card.Text>
                          <Card.Link href="#" onClick={() => navigate('/classes')}>
                            Manage Classes
                          </Card.Link>
                        </Card.Body>
                      </Card>
                    </Col>

                    {/* Lectures Card - for Program Leaders only */}
                    {user?.role === 'program_leader' && (
                      <Col md={4} className="mb-3">
                        <Card className="h-100 text-center border-0 shadow-sm">
                          <Card.Body>
                            <Card.Title>📚 Lectures</Card.Title>
                            <Card.Text>
                              Manage lecture schedules, assignments, and academic calendar across all programs.
                            </Card.Text>
                            <Card.Link href="#" onClick={() => navigate('/lectures')}>
                              Manage Lectures
                            </Card.Link>
                          </Card.Body>
                        </Card>
                      </Col>
                    )}

                    {/* Reports Card - for all users */}
                    <Col md={4} className="mb-3">
                      <Card className="h-100 text-center border-0 shadow-sm">
                        <Card.Body>
                          <Card.Title>📋 Reports</Card.Title>
                          <Card.Text>
                            Create, view, and manage academic reports and submissions.
                          </Card.Text>
                          <Card.Link href="#" onClick={() => navigate('/reports')}>
                            View Reports
                          </Card.Link>
                        </Card.Body>
                      </Card>
                    </Col>

                    {/* Rating Card - for all users */}
                    <Col md={4} className="mb-3">
                      <Card className="h-100 text-center border-0 shadow-sm">
                        <Card.Body>
                          <Card.Title>⭐ Rating</Card.Title>
                          <Card.Text>
                            Access rating systems and performance evaluation tools.
                          </Card.Text>
                          <Card.Link href="#" onClick={() => navigate('/rating')}>
                            Go to Rating
                          </Card.Link>
                        </Card.Body>
                      </Card>
                    </Col>

                    {/* Monitoring Card - for all users */}
                    <Col md={4} className="mb-3">
                      <Card className="h-100 text-center border-0 shadow-sm">
                        <Card.Body>
                          <Card.Title>📊 Monitoring</Card.Title>
                          <Card.Text>
                            Track student progress and class performance metrics in real-time.
                          </Card.Text>
                          <Card.Link href="#" onClick={() => navigate('/monitoring')}>
                            View Monitoring
                          </Card.Link>
                        </Card.Body>
                      </Card>
                    </Col>

                    {/* Create Report Card - for Lecturers only */}
                    {user?.role === 'lecturer' && (
                      <Col md={4} className="mb-3">
                        <Card className="h-100 text-center border-0 shadow-sm">
                          <Card.Body>
                            <Card.Title>📝 Create Report</Card.Title>
                            <Card.Text>
                              Create new academic reports and documentation for your classes.
                            </Card.Text>
                            <Card.Link href="#" onClick={() => navigate('/create-report')}>
                              Create New Report
                            </Card.Link>
                          </Card.Body>
                        </Card>
                      </Col>
                    )}
                  </Row>
                )}

                {/* Lecturer Views */}
                {user?.role === 'lecturer' && currentView === 'classes' && (
                  <Card className="h-100 mb-4 eye-catch">
                    <Card.Body>
                      <h2 className="mb-3 text-center">🏫 My Classes</h2>
                      <p className="text-muted text-center">Overview of your assigned classes, schedules, and enrolled students.</p>
                      <table className="table table-bordered table-hover mt-4">
                        <thead className="table-light">
                          <tr>
                            <th>Class Name</th>
                            <th>Course Code</th>
                            <th>Schedule</th>
                            <th>Enrolled Students</th>
                            <th>Room</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td>Web Development</td>
                            <td>WDV101</td>
                            <td>Mon & Wed 10:00-12:00</td>
                            <td>30</td>
                            <td>Lab 2</td>
                          </tr>
                          <tr>
                            <td>Database Systems</td>
                            <td>DBS202</td>
                            <td>Tue & Thu 14:00-16:00</td>
                            <td>28</td>
                            <td>Room 5</td>
                          </tr>
                        </tbody>
                      </table>
                      <h5 className="mt-4">Class Actions</h5>
                      <div className="d-flex gap-2 flex-wrap">
                        <button className="btn btn-primary" onClick={() => alert('Add Student modal would open here.')}>Add Student</button>
                        <button className="btn btn-secondary" onClick={() => alert('Student list for this class would be shown here.')}>View Student List</button>
                        <button className="btn btn-success" onClick={() => alert('Schedule PDF download would start here.')}>Download Schedule</button>
                      </div>
                    </Card.Body>
                  </Card>
                )}
                {user?.role === 'principal_lecturer' && currentView === 'reports' && (
                  <Card className="h-100 mb-4 eye-catch">
                    <Card.Body>
                      <h2 className="mb-3 text-center">📑 View Reports</h2>
                      <p className="text-muted text-center">Review all submitted reports from lecturers in your stream.</p>
                      <table className="table table-striped table-hover mt-4">
                        <thead className="table-light">
                          <tr>
                            <th>Report ID</th>
                            <th>Lecturer</th>
                            <th>Class</th>
                            <th>Topic</th>
                            <th>Date Submitted</th>
                            <th>Status</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td>RPT-0020</td>
                            <td>Dr. Alice Brown</td>
                            <td>Web Development</td>
                            <td>React Lifecycle</td>
                            <td>2025-10-18</td>
                            <td><span className="badge bg-warning">Pending</span></td>
                            <td>
                              <button className="btn btn-sm btn-info">Review</button>
                            </td>
                          </tr>
                          <tr>
                            <td>RPT-0019</td>
                            <td>Prof. Mark Lee</td>
                            <td>Database Systems</td>
                            <td>Stored Procedures</td>
                            <td>2025-10-17</td>
                            <td><span className="badge bg-success">Approved</span></td>
                            <td>
                              <button className="btn btn-sm btn-secondary">View</button>
                            </td>
                          </tr>
                          <tr>
                            <td>RPT-0018</td>
                            <td>Dr. Alice Brown</td>
                            <td>Web Development</td>
                            <td>Hooks</td>
                            <td>2025-10-16</td>
                            <td><span className="badge bg-danger">Rejected</span></td>
                            <td>
                              <button className="btn btn-sm btn-warning">Resubmit</button>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                      <div className="mt-4">
                        <h5>Report Insights</h5>
                        <ul className="list-group">
                          <li className="list-group-item d-flex justify-content-between align-items-center">
                            Total Reports Reviewed <span className="badge bg-success">15</span>
                          </li>
                          <li className="list-group-item d-flex justify-content-between align-items-center">
                            Pending Reviews <span className="badge bg-warning">2</span>
                          </li>
                          <li className="list-group-item d-flex justify-content-between align-items-center">
                            Rejected Reports <span className="badge bg-danger">1</span>
                          </li>
                        </ul>
                      </div>
                    </Card.Body>
                  </Card>
                )}
                {user?.role === 'lecturer' && currentView === 'monitor' && (
                  <Card className="h-100 mb-4 eye-catch">
                    <Card.Body>
                      <h2 className="mb-3 text-center">📊 Student Monitoring Dashboard</h2>
                      <p className="text-muted text-center">Track attendance, grades, and engagement for your classes in real time.</p>
                      <div className="mb-4 d-flex justify-content-around">
                        <div className="monitor-stat">
                          <h5>Attendance Rate</h5>
                          <span className="display-6 text-success">96%</span>
                        </div>
                        <div className="monitor-stat">
                          <h5>Average Grade</h5>
                          <span className="display-6 text-primary">B+</span>
                        </div>
                        <div className="monitor-stat">
                          <h5>Active Students</h5>
                          <span className="display-6 text-info">28</span>
                        </div>
                        <div className="monitor-stat">
                          <h5>Assignments Due</h5>
                          <span className="display-6 text-warning">3</span>
                        </div>
                      </div>
                      <h4 className="mt-4">Recent Attendance</h4>
                      <table className="table table-striped table-hover mt-2">
                        <thead>
                          <tr>
                            <th>Student Name</th>
                            <th>Date</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td>Jane Doe</td>
                            <td>2025-10-17</td>
                            <td><span className="badge bg-success">Present</span></td>
                          </tr>
                          <tr>
                            <td>John Smith</td>
                            <td>2025-10-17</td>
                            <td><span className="badge bg-danger">Absent</span></td>
                          </tr>
                          <tr>
                            <td>Mary Johnson</td>
                            <td>2025-10-17</td>
                            <td><span className="badge bg-success">Present</span></td>
                          </tr>
                        </tbody>
                      </table>
                      <h4 className="mt-4">Class Engagement</h4>
                      <ul className="list-group">
                        <li className="list-group-item d-flex justify-content-between align-items-center">
                          Group Project Participation
                          <span className="badge bg-info">High</span>
                        </li>
                        <li className="list-group-item d-flex justify-content-between align-items-center">
                          Assignment Submission Rate
                          <span className="badge bg-success">98%</span>
                        </li>
                        <li className="list-group-item d-flex justify-content-between align-items-center">
                          Questions Asked in Class
                          <span className="badge bg-warning">Moderate</span>
                        </li>
                      </ul>
                    </Card.Body>
                  </Card>
                )}
                {user?.role === 'lecturer' && currentView === 'rate' && (
                  <Card className="h-100 mb-4 eye-catch">
                    <Card.Body>
                      <h2 className="mb-3 text-center">⭐ Class Rating & Feedback</h2>
                      <p className="text-muted text-center">View and submit ratings for your classes and students' performance.</p>
                      <div className="mb-4">
                        <h5>Recent Ratings</h5>
                        <table className="table table-striped table-hover mt-2">
                          <thead>
                            <tr>
                              <th>Class</th>
                              <th>Student</th>
                              <th>Rating</th>
                              <th>Feedback</th>
                              <th>Date</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <td>Web Development</td>
                              <td>Jane Doe</td>
                              <td><span className="text-warning">★★★★☆</span></td>
                              <td>Excellent project work!</td>
                              <td>2025-10-17</td>
                            </tr>
                            <tr>
                              <td>Database Systems</td>
                              <td>John Smith</td>
                              <td><span className="text-warning">★★★☆☆</span></td>
                              <td>Needs improvement in assignments.</td>
                              <td>2025-10-16</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                      <h5 className="mt-4">Submit New Rating</h5>
                      <form className="row g-3">
                        <div className="col-md-4">
                          <label className="form-label">Class</label>
                          <select className="form-select" defaultValue="">
                            <option value="">Select class</option>
                            <option>Web Development</option>
                            <option>Database Systems</option>
                          </select>
                        </div>
                        <div className="col-md-4">
                          <label className="form-label">Student</label>
                          <input type="text" className="form-control" placeholder="Enter student name" />
                        </div>
                        <div className="col-md-4">
                          <label className="form-label">Rating</label>
                          <select className="form-select" defaultValue="">
                            <option value="">Select rating</option>
                            <option>★★★★★</option>
                            <option>★★★★☆</option>
                            <option>★★★☆☆</option>
                            <option>★★☆☆☆</option>
                            <option>★☆☆☆☆</option>
                          </select>
                        </div>
                        <div className="col-12">
                          <label className="form-label">Feedback</label>
                          <textarea className="form-control" rows="2" placeholder="Write feedback..."></textarea>
                        </div>
                        <div className="col-12 text-end">
                          <button type="submit" className="btn btn-primary mt-2">Submit Rating</button>
                        </div>
                      </form>
                    </Card.Body>
                  </Card>
                )}
                {user?.role === 'lecturer' && currentView === 'dashboard' && (
                  <Card className="h-100 mb-4 eye-catch">
                    <Card.Body className="text-center">
                      <Card.Title>Lecturer Dashboard</Card.Title>
                      <Card.Text>Welcome, {user?.name}! Use the sidebar to access your features.</Card.Text>
                    </Card.Body>
                  </Card>
                )}
                {/* Add marks to project work section for lecturer */}
                {user?.role === 'lecturer' && (
                  <Card className="h-100 mb-4 eye-catch">
                    <Card.Body className="text-center">
                      <Card.Title>Add Marks to Project Work</Card.Title>
                      <Card.Text>Enter marks for student project work below.</Card.Text>
                      {/* Add your marks entry form/UI here */}
                    </Card.Body>
                  </Card>
                )}
                {/* Other roles and views remain unchanged */}
                {/* ...existing code for student, principal_lecturer, program_leader... */}
              </Col>
            </Row>
          </Container>
        </Col>
      </Row>
    </Container>
  );
}

export default Dashboard;