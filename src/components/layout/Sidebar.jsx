// src/components/layout/Sidebar.jsx
import React from 'react';
import { Nav } from 'react-bootstrap';

const Sidebar = () => {
  return (
    <Nav className="col-md-12 d-none d-md-block bg-light sidebar">
      <div className="sidebar-sticky">
        <Nav.Item>
          <Nav.Link href="/dashboard">Dashboard</Nav.Link>
        </Nav.Item>
        <Nav.Item>
          <Nav.Link href="/users">Pengguna</Nav.Link>
        </Nav.Item>
        {/* Tambahkan link lainnya */}
      </div>
    </Nav>
  );
};

export default Sidebar;