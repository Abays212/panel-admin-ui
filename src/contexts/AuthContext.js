// src/contexts/AuthContext.js

import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const useAuth = () => {
  return useContext(AuthContext);
};

// Hapus semua logika untuk membuat atau menyimpan array 'users' secara lokal.
// Data pengguna (users) dan otentikasi kini dikelola sepenuhnya oleh backend.
const getInitialUsers = () => {
  return []; 
};

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    // Memuat status otentikasi dari Local Storage
    return localStorage.getItem('isAuthenticated') === 'true';
  });

  const [user, setUser] = useState(() => {
    // Memuat objek pengguna dari Local Storage
    const storedUser = localStorage.getItem('user');
    // Tambahkan pemeriksaan tambahan untuk menghindari crash jika storedUser adalah string 'null' atau undefined
    return storedUser && storedUser !== 'null' && storedUser !== 'undefined' ? JSON.parse(storedUser) : null;
  });

  // State 'users' dipertahankan hanya agar komponen lama tidak crash,
  // tetapi tidak digunakan untuk otentikasi.
  const [users, setUsers] = useState(getInitialUsers);

  // Efek untuk menyimpan status dan objek pengguna ke Local Storage
  useEffect(() => {
    localStorage.setItem('isAuthenticated', isAuthenticated);
    // Simpan objek user atau string 'null'
    localStorage.setItem('user', user ? JSON.stringify(user) : 'null'); 
  }, [isAuthenticated, user]);

  // FUNGSI LOGIN BARU
  // Fungsi ini tidak lagi menerima username dan password.
  // Ia menerima objek pengguna (userData) yang SUDAH divalidasi dan dikirim dari LoginPage.jsx
  const login = (userData) => {
    if (userData && userData.username) {
      setIsAuthenticated(true);
      setUser(userData);
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
    setUser(null); // Penting: Menghapus data pengguna saat logout
  };

  // Fungsi ADDUSER BARU
  // Pendaftaran sekarang ditangani oleh rute /register di backend.
  const addUser = (newUser) => {
      console.error('Pendaftaran ditangani oleh backend, fungsi ini harus memanggil API.');
      return false;
  };

  const value = {
    isAuthenticated,
    user,
    users, // Disediakan untuk kompatibilitas, tapi data kosong
    login,
    logout,
    addUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};