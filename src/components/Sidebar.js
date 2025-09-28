// src/components/Sidebar.jsx

import React from 'react';
import { Nav } from 'react-bootstrap';
import { Link } from 'react-router-dom';
// PENTING: Impor hook useAuth untuk mendapatkan data pengguna
import { useAuth } from '../contexts/AuthContext'; 

const Sidebar = () => {
    // Dapatkan informasi pengguna dan peran (role)
    const { user } = useAuth();
    
    // Tentukan peran pengguna
    const role = user ? user.role : null;

    // Jika peran tidak ditemukan (misalnya, loading), kembalikan null atau loader
    if (!role) {
        return null; 
    }

    // --- Definisi Link untuk Admin ---
    const AdminLinks = (
        <>
            <Nav.Item>
                <Nav.Link as={Link} to="/dashboard" className="text-white">Dashboard</Nav.Link>
            </Nav.Item>
            <Nav.Item>
                <Nav.Link as={Link} to="/users" className="text-white">Pengguna</Nav.Link>
            </Nav.Item>
            <Nav.Item>
                <Nav.Link as={Link} to="/products" className="text-white">Produk</Nav.Link>
            </Nav.Item>
        </>
    );

    // --- Definisi Link untuk User Biasa ---
    // Diarahkan ke /user-dashboard dan link lain yang Anda usulkan
    const UserLinks = (
        <>
            <Nav.Item>
                <Nav.Link as={Link} to="/user-dashboard" className="text-white">Dashboard</Nav.Link>
            </Nav.Item>
            <Nav.Item>
                <Nav.Link as={Link} to="/my-uploads" className="text-white">File Saya (Upload)</Nav.Link>
            </Nav.Item>
            <Nav.Item>
                <Nav.Link as={Link} to="/activity-log" className="text-white">Rekap Aktivitas</Nav.Link>
            </Nav.Item>
            {/* Tambahkan link lain yang relevan untuk user jika ada */}
        </>
    );

    return (
        <Nav className="flex-column p-3">
            {role === 'admin' ? AdminLinks : UserLinks}
        </Nav>
    );
};

export default Sidebar;