// src/components/Header.jsx

import React from 'react';
import { Navbar, Container, Button, Nav } from 'react-bootstrap';
import { useAuth } from '../contexts/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

const Header = () => {
  // Dapatkan semua data yang diperlukan dari AuthContext
  const { isAuthenticated, user, logout } = useAuth(); 
  const navigate = useNavigate();

  // Tentukan path beranda (home path) berdasarkan peran pengguna
  const homePath = isAuthenticated && user?.role === 'admin' 
    ? "/dashboard" 
    : "/user-dashboard";

  // Tentukan Judul Navbar secara dinamis
  const dashboardTitle = isAuthenticated && user?.role === 'admin' 
    ? "Admin Panel" 
    : "User Dashboard";

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    // Mengubah warna Navbar menjadi gelap (dark) untuk kontras yang lebih baik
    <Navbar bg="dark" variant="dark" expand="lg" className="shadow-lg p-2">
      <Container fluid>
        {/* Judul Dashboard yang Dinamis */}
        <Navbar.Brand as={Link} to={homePath}>
          {dashboardTitle}
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="basic-navbar-nav" />

        <Navbar.Collapse id="basic-navbar-nav" className="justify-content-end">
          <Nav>
            {isAuthenticated ? (
              // Bagian untuk Pengguna yang Sudah Login
              <>
                <Navbar.Text className="text-white me-3">
                  {/* Menampilkan Username dan Role */}
                  Halo, {user?.username} 
                </Navbar.Text>
                
                <Button 
                  variant="outline-light" // Menggunakan outline-light agar tombol lebih elegan di latar gelap
                  onClick={handleLogout}
                >
                  Logout
                </Button>
              </>
            ) : (
              // Bagian untuk Pengguna yang Belum Login
              <Button variant="success" as={Link} to="/login">
                Login
              </Button>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Header;