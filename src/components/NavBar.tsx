import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar, Nav, Container, Button } from 'react-bootstrap';
import { authService } from '../services/authService';
import ChangePassword from './ChangePassword';
import './NavBar.css';

const NavBar: React.FC = () => {
  const navigate = useNavigate();
  const user = authService.getCurrentUser();
  const [showChangePassword, setShowChangePassword] = useState(false);

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  if (!user) {
    return null;
  }

  return (
    <>
      <Navbar bg="light" expand="lg" className="navbar-custom" sticky="top">
        <Container>
          <Navbar.Brand href="/dashboard" className="brand">
            🧵 Rural Weavers
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="ms-auto align-items-center">
              <Nav.Link href="/dashboard">Dashboard</Nav.Link>
              <span className="nav-user">
                {user.username} ({user.role})
              </span>
              <Button
                variant="outline-info"
                size="sm"
                onClick={() => setShowChangePassword(true)}
                className="ms-2"
              >
                Change Password
              </Button>
              <Button
                variant="outline-danger"
                size="sm"
                onClick={handleLogout}
                className="ms-2"
              >
                Logout
              </Button>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
      <ChangePassword show={showChangePassword} onClose={() => setShowChangePassword(false)} />
    </>
  );
};

export default NavBar;
