import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx'; 
import UserDashboard from './pages/UserDashboard.jsx'; 
import UsersPage from './pages/UsersPage.jsx';
import UserDetailPage from './pages/UserDetailPage.jsx'; 
import ProductsPage from './pages/ProductsPage.jsx';

// 🚀 IMPORT KOMPONEN BARU UNTUK USER
import MyUploadsPage from './pages/MyUploadsPage.jsx'; 
import ActivityLogPage from './pages/ActivityLogPage.jsx'; 
// ⭐ IMPORT KOMPONEN UPLOAD.JSX YANG BARU
import Upload from './pages/Upload.jsx'; 

import { AuthProvider, useAuth } from './contexts/AuthContext';

/**
 * Komponen Pembungkus untuk Halaman yang Membutuhkan Autentikasi dan Peran (Role-Based Access Control)
 */
const ProtectedRoute = ({ allowedRoles }) => {
    const { isAuthenticated, user } = useAuth();
    
    if (!isAuthenticated) {
        // Jika belum login, arahkan ke halaman login
        return <Navigate to="/login" replace />;
    }

    // Cek apakah user ada dan perannya diizinkan
    if (user && allowedRoles && allowedRoles.indexOf(user.role) === -1) {
        // Jika peran tidak sesuai, arahkan ke halaman unauthorized
        return <Navigate to="/unauthorized" replace />;
    }

    // Tampilkan Layout (Sidebar, Header) dan Konten (Outlet)
    return <Layout><Outlet /></Layout>;
};

function App() {
    return (
        <Router>
            <AuthProvider>
                <Routes>
                    {/* Rute Publik */}
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/unauthorized" element={<div className="text-center p-5"><h3>Akses Ditolak</h3><p>Anda tidak memiliki izin untuk melihat halaman ini.</p></div>} />
                    
                    {/* Rute untuk Admin (Role: 'admin') */}
                    <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                        <Route path="/dashboard" element={<AdminDashboard />} />
                        <Route path="/users" element={<UsersPage />} />
                        <Route path="/products" element={<ProductsPage />} />
                        <Route path="/users/:username" element={<UserDetailPage />} />
                    </Route>

                    {/* Rute untuk Pengguna Biasa (Role: 'user') */}
                    <Route element={<ProtectedRoute allowedRoles={['user']} />}>
                        <Route path="/user-dashboard" element={<UserDashboard />} />
                        <Route path="/my-uploads" element={<MyUploadsPage />} />
                        <Route path="/activity-log" element={<ActivityLogPage />} />
                        {/* 🌟 RUTE KRITIS UNTUK UPLOAD.JSX 🌟 */}
                        <Route path="/upload" element={<Upload />} /> 
                    </Route>
                    
                    {/* Rute Default/Root */}
                    <Route path="/" element={<InitialRedirect />} />
                </Routes>
            </AuthProvider>
        </Router>
    );
}

/**
 * Komponen untuk mengarahkan pengguna ke dashboard yang tepat setelah login
 */
const InitialRedirect = () => {
    const { isAuthenticated, user } = useAuth();
    
    // Tunggu hingga status otentikasi dimuat
    if (isAuthenticated === null) return null; 

    if (isAuthenticated && user) {
        // Redirect Admin
        if (user.role === 'admin') {
            return <Navigate to="/dashboard" replace />;
        }
        // Redirect User
        if (user.role === 'user') {
            return <Navigate to="/user-dashboard" replace />;
        }
    }

    // Jika belum login, arahkan ke login
    return <Navigate to="/login" replace />;
};

export default App;