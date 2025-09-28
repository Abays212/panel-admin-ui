// src/components/Layout.jsx

import React from 'react';
import { Outlet } from 'react-router-dom'; // Menggunakan Outlet, bukan children, untuk Nested Routes
import Header from './Header';
import Sidebar from './Sidebar';

const Layout = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      
      {/* 1. HEADER (Tetap di atas, Lebar Penuh) */}
      <Header />

      {/* 2. BODY CONTAINER (Sidebar + Konten Utama) */}
      <div style={{ display: 'flex', flexGrow: 1 }}>
        
        {/* SIDEBAR (Lebar Tetap, Latar Gelap) */}
        <aside style={{ 
          width: '250px', 
          minWidth: '250px', 
          backgroundColor: '#2c3e50', // Warna biru tua/darker navy yang lebih modern
          color: '#ecf0f1', // Teks abu-abu muda
          boxShadow: '2px 0 5px rgba(0, 0, 0, 0.2)' // Efek shadow tipis
        }}>
          <Sidebar />
        </aside>

        {/* KONTEN UTAMA (Ambil sisa lebar) */}
        <main style={{ 
          flexGrow: 1, 
          padding: '25px', // Padding lebih besar
          backgroundColor: '#f4f7f6', // Latar belakang abu-abu terang
          overflowY: 'auto' // Memungkinkan scroll di bagian konten saja
        }}>
          {/* Outlet merender konten spesifik (Dashboard, UsersPage, dll.) */}
          <Outlet /> 
        </main>
      </div>
    </div>
  );
};

export default Layout;