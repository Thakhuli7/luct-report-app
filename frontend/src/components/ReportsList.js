
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Table, Alert } from 'react-bootstrap';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import './Dashboard.css';

function Sidebar({ currentView, setCurrentView, user, onLogout }) {
  const getMenuItems = (role) => {
    const baseItems = [
      { key: 'dashboard', label: 'Dashboard', icon: '📊' },
      { key: 'reports', label: 'View Reports', icon: '📋' },
    ];
    if (role === 'lecturer') {
      baseItems.splice(1, 0, { key: 'create-report', label: 'Create Report', icon: '✏️' });
    }
    if (role === 'student') {
      baseItems.push(
        { key: 'monitor', label: 'Monitor', icon: '👁️' },
        { key: 'rate', label: 'Rate', icon: '⭐' }
      );
    }
    if (role === 'principal_lecturer') {
      baseItems.push({ key: 'feedback', label: 'Provide Feedback', icon: '💬' });
    }
    if (role === 'program_leader') {
      baseItems.push({ key: 'courses', label: 'Manage Courses', icon: '📚' });
    }
    baseItems.push({ key: 'profile', label: 'Change Profile', icon: '👤' });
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
}



function ReportsList() {
  const { user, logout } = useAuth();
  const [currentView, setCurrentView] = useState('reports');
  const [reports, setReports] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchReports();
    // eslint-disable-next-line
  }, []);

  const fetchReports = async (search = '') => {
    try {
      setLoading(true);
      const url = search
        ? `http://localhost:5000/api/reports/search?q=${encodeURIComponent(search)}`
        : 'http://localhost:5000/api/reports';
      const response = await axios.get(url);
      setReports(response.data);
      setError('');
    } catch (error) {
      setError('Failed to fetch reports');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchReports(searchTerm);
  };

  const handleReset = () => {
    setSearchTerm('');
    fetchReports();
  };

  // Navigation for sidebar
  const handleSidebarNav = (view) => {
    setCurrentView(view);
    switch (view) {
      case 'dashboard':
        window.location.href = '/dashboard';
        break;
      case 'create-report':
        window.location.href = '/create-report';
        break;
      case 'reports':
        window.location.href = '/reports';
        break;
      // Add more navigation as needed
      default:
        break;
    }
  };

  return (
    <Container fluid className="p-0 dashboard-container">
      <Row className="g-0">
        {/* Sidebar Column */}
        <Col xs={12} md={3} lg={2} className="sidebar-col">
          <Sidebar
            currentView={currentView}
            setCurrentView={handleSidebarNav}
            user={user}
            onLogout={logout}
          />
        </Col>
        {/* Main Content Column */}
        <Col xs={12} md={9} lg={10} className="main-content-col">
          <Container className="mt-4">
            <Row>
              <Col>
                <Card>
                  <Card.Header>
                    <h3>Reports</h3>
                  </Card.Header>
                  <Card.Body>
                    {/* Search Form */}
                    <Form onSubmit={handleSearch} className="mb-4">
                      <Row>
                        <Col md={8}>
                          <Form.Control
                            type="text"
                            placeholder="Search by course name, code, lecturer, or topic..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                          />
                        </Col>
                        <Col md={2}>
                          <Button variant="primary" type="submit" className="w-100">
                            Search
                          </Button>
                        </Col>
                        <Col md={2}>
                          <Button variant="secondary" onClick={handleReset} className="w-100">
                            Reset
                          </Button>
                        </Col>
                      </Row>
                    </Form>

                    {error && <Alert variant="danger">{error}</Alert>}

                    {loading ? (
                      <div className="text-center">
                        <div className="spinner-border" role="status">
                          <span className="visually-hidden">Loading...</span>
                        </div>
                        <p>Loading reports...</p>
                      </div>
                    ) : (
                      <Table striped bordered hover responsive>
                        <thead>
                          <tr>
                            <th>Course Code</th>
                            <th>Course Name</th>
                            <th>Lecturer</th>
                            <th>Class</th>
                            <th>Date</th>
                            <th>Students Present</th>
                            <th>Topic</th>
                          </tr>
                        </thead>
                        <tbody>
                          {reports.length === 0 ? (
                            <tr>
                              <td colSpan="7" className="text-center">No reports found</td>
                            </tr>
                          ) : (
                            reports.map((report) => (
                              <tr key={report.id}>
                                <td>{report.course_code}</td>
                                <td>{report.course_name}</td>
                                <td>{report.lecturer_name}</td>
                                <td>{report.class_name}</td>
                                <td>{new Date(report.date_of_lecture).toLocaleDateString()}</td>
                                <td>{report.actual_students_present} / {report.total_registered_students}</td>
                                <td>{report.topic_taught.substring(0, 50)}...</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </Table>
                    )}
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </Container>
        </Col>
      </Row>
    </Container>
  );
}

export default ReportsList;

