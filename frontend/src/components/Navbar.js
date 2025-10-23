import React from 'react';
import { Navbar as BSNavbar, Nav, Container, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <BSNavbar bg="dark" variant="dark" expand="lg">
      <Container>
        <BSNavbar.Brand as={Link} to="/">
          LUCT Reporting System
        </BSNavbar.Brand>
        <BSNavbar.Toggle aria-controls="basic-navbar-nav" />
        <BSNavbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            {user && (
              <>
                <Nav.Link as={Link} to="/dashboard">
                  Dashboard
                </Nav.Link>
                {user.role === 'lecturer' && (
                  <Nav.Link as={Link} to="/create-report">
                    Create Report
                  </Nav.Link>
                )}
                {/* Add Courses link for Principal Lecturer */}
                {user.role === 'principal_lecturer' && (
                  <Nav.Link as={Link} to="/courses">
                    Courses
                  </Nav.Link>
                )}
                {/* Add Lectures link for Program Leader only */}
                {user.role === 'program_leader' && (
                  <Nav.Link as={Link} to="/lectures">
                    Lectures
                  </Nav.Link>
                )}
                <Nav.Link as={Link} to="/reports">
                  Reports
                </Nav.Link>
                {/* Add Classes link for ALL authenticated users */}
                <Nav.Link as={Link} to="/classes">
                  Classes
                </Nav.Link>
                {/* Add Rating link for ALL authenticated users */}
                <Nav.Link as={Link} to="/rating">
                  Rating
                </Nav.Link>
                {/* Add Monitoring link for ALL authenticated users */}
                <Nav.Link as={Link} to="/monitoring">
                  Monitoring
                </Nav.Link>
              </>
            )}
          </Nav>
          <Nav>
            {user ? (
              <>
                <BSNavbar.Text className="me-3">
                  Welcome, {user.name} ({user.role})
                </BSNavbar.Text>
                <Button variant="outline-light" onClick={handleLogout}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Nav.Link as={Link} to="/login">
                  Login
                </Nav.Link>
                <Nav.Link as={Link} to="/register">
                  Register
                </Nav.Link>
              </>
            )}
          </Nav>
        </BSNavbar.Collapse>
      </Container>
    </BSNavbar>
  );
}

export default Navbar;