// src/pages/UsersPage.jsx - KODE FINAL REAL-TIME DENGAN SOCKET.IO

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import io from 'socket.io-client'; // Pastikan ini terinstal

// URL koneksi Socket.IO (Ganti jika server Anda berbeda)
const SOCKET_SERVER_URL = 'http://localhost:5000';
const socket = io(SOCKET_SERVER_URL);

// Fungsi bantuan untuk mengkonversi Byte ke unit yang lebih mudah dibaca (MB, GB)
const formatBytes = (bytes, decimals = 2) => {
    // Pastikan input adalah angka yang valid
    const safeBytes = Number(bytes) || 0; 
    if (safeBytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    // Sizes: Bytes, KB, MB, GB, TB
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(safeBytes) / Math.log(k));
    return parseFloat((safeBytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

const UsersPage = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null); 
    
    // State BARU untuk data Real-Time dari Socket.IO
    const [onlineUsersCount, setOnlineUsersCount] = useState(0); 

    // 1. Fungsi untuk mengambil data awal pengguna (saat komponen pertama dimuat)
    const fetchInitialUsers = async () => {
        try {
            const API_URL = `${SOCKET_SERVER_URL}/api/users`;
            const response = await fetch(API_URL); 
            
            if (!response.ok) {
                throw new Error(`Gagal mengambil data dari ${API_URL}: Status ${response.status}`);
            }
            
            const data = await response.json();
            
            // --- SIMULASI DATA STORAGE (PERLU DIPERTANYAKAN) ---
            // Karena ini adalah kode client, kita asumsikan data storage berasal dari backend.
            // Jika backend Anda TIDAK menyediakan storageUsed/storageLimit, 
            // Anda harus mengaktifkan kembali blok SIMULASI STORAGE di sini. 
            // Namun, untuk kode murni Socket.IO, kita asumsikan server mengirim data yang lengkap.
            
            setUsers(data);
            setError(null);
        } catch (err) {
            console.error('Error fetching initial data:', err);
            setError(`Gagal memuat daftar pengguna: ${err.message}. Pastikan server backend berjalan.`);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // Panggil fungsi untuk memuat data pengguna awal
        fetchInitialUsers();
        
        // 2. SETUP SOCKET.IO LISTENERS
        
        // Listener untuk update jumlah pengguna online
        socket.on('online_users_update', (data) => {
            // Data harus berupa objek { count: number }
            if (data && typeof data.count === 'number') {
                setOnlineUsersCount(data.count);
                console.log(`[Socket.IO] Pengguna Online diperbarui: ${data.count}`);
            }
        });

        // Listener untuk update daftar pengguna dan storage (saat ada register/delete/update storage)
        socket.on('users_data_update', (updatedUsers) => {
            // updatedUsers harus berupa Array of User Objects
            if (Array.isArray(updatedUsers)) {
                 // Di sini Anda mungkin perlu menambahkan kembali logika simulasi/perhitungan persentase 
                 // JIKA server hanya mengirim data mentah dan BUKAN data yang sudah dihitung.
                setUsers(updatedUsers); 
                console.log(`[Socket.IO] Data Pengguna & Storage diperbarui.`);
            }
        });
        
        // Handle koneksi/diskoneksi (Opsional, untuk debugging)
        socket.on('connect', () => console.log('[Socket.IO] Terhubung ke server.'));
        socket.on('disconnect', () => console.log('[Socket.IO] Terputus dari server.'));


        // Hapus listeners saat komponen dilepas (cleanup)
        return () => {
            socket.off('online_users_update');
            socket.off('users_data_update');
            socket.off('connect');
            socket.off('disconnect');
        };

    }, []); // useEffect dijalankan sekali saat komponen dimuat
    
    // Hitung Statistik Global dari data 'users' yang sudah diperbarui secara real-time
    // Menggunakan null-check (|| 0) untuk keamanan
    const totalUsed = users.reduce((sum, user) => sum + (user.storageUsed || 0), 0);
    const totalLimit = users.reduce((sum, user) => sum + (user.storageLimit || 0), 0);
    const globalPercent = totalLimit > 0 ? (totalUsed / totalLimit) * 100 : 0;
    
    // --- Logika Aksi Admin ---
    const handleDelete = (username) => {
        if(window.confirm(`Apakah Anda yakin ingin menghapus pengguna ${username} dan semua datanya? (Ini akan memicu event Socket.IO di backend) `)) {
            // Di implementasi nyata, Anda akan memanggil API DELETE di sini.
            console.log(`[AKSI] Menghapus pengguna: ${username}...`);
            // Setelah API DELETE berhasil, server backend HARUS mengirim event 'users_data_update'
            // agar daftar pengguna diperbarui secara otomatis.
            
            // CONTOH: fetch('http://localhost:5000/api/users/' + username, { method: 'DELETE' });
        }
    };
    
    const handleEdit = (username) => {
        console.log(`[AKSI] Mengedit pengguna: ${username}...`);
    };
    // --------------------------------------------------------

    if (loading) {
        return <div className="text-center mt-5">Memuat data pengguna...</div>;
    }
    
    return (
        <div>
            <h2 className="mb-4">Pengelolaan Pengguna & Monitoring Storage 📊</h2>
            
            {/* INDIKATOR REAL-TIME & TOTAL PENGGUNA */}
            <div className="row mb-4">
                {/* Total Pengguna Terdaftar */}
                <div className="col-md-6">
                    <div className="card text-white bg-info">
                        <div className="card-body">
                            <h5 className="card-title">👥 Total Pengguna Terdaftar</h5>
                            <p className="card-text display-4">{users.length}</p>
                            <small>Data diperbarui secara real-time melalui Socket.IO.</small>
                        </div>
                    </div>
                </div>
                
                {/* Pengguna Online (Real-Time Socket.IO) */}
                <div className="col-md-6">
                    <div className="card text-white bg-success">
                        <div className="card-body">
                            <h5 className="card-title">🟢 Pengguna Sedang Online</h5>
                            {/* Angka ini diperbarui oleh event Socket.IO */}
                            <p className="card-text display-4">{onlineUsersCount}</p>
                            <small>Diperbarui secara real-time melalui Socket.IO.</small>
                        </div>
                    </div>
                </div>
            </div>
            {/* AKHIR INDIKATOR */}

            {/* RINGKASAN MONITORING STORAGE GLOBAL */}
            <div className="card mb-4">
                <div className="card-header bg-primary text-white">
                    Ringkasan Penggunaan Storage Global
                </div>
                <div className="card-body">
                    <div className="row">
                        <div className="col-md-12">
                            <h5>Storage Terpakai: {formatBytes(totalUsed)} dari {formatBytes(totalLimit)}</h5>
                            <div className="progress" style={{ height: '25px' }}>
                                <div 
                                    className={`progress-bar ${globalPercent > 80 ? 'bg-danger' : 'bg-success'}`} 
                                    role="progressbar" 
                                    style={{ width: `${globalPercent}%` }} 
                                    aria-valuenow={globalPercent} 
                                    aria-valuemin="0" 
                                    aria-valuemax="100"
                                >
                                    {globalPercent.toFixed(1)}% Terpakai 
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/* AKHIR RINGKASAN MONITORING STORAGE GLOBAL */}

            {/* DAFTAR PENGGUNA */}
            <div className="card">
                <div className="card-header">
                    Daftar Pengguna ({users.length} total)
                </div>
                <div className="card-body">
                    {error && <div className="alert alert-danger">{error}</div>}
                    
                    <button className="btn btn-primary mb-3" onClick={() => console.log('Tambah Pengguna')}>
                        Tambah Pengguna Baru
                    </button>

                    <table className="table table-striped">
                        <thead>
                            <tr>
                                <th scope="col">#</th>
                                <th scope="col" style={{ width: '20%' }}>Username (Folder)</th>
                                <th scope="col" style={{ width: '10%' }}>Role</th>
                                <th scope="col" style={{ width: '15%' }}>Jumlah File</th>
                                <th scope="col" style={{ width: '35%' }}>Penggunaan Storage</th>
                                <th scope="col" style={{ width: '20%' }}>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="text-center">Belum ada pengguna terdaftar.</td>
                                </tr>
                            ) : (
                                users.map((user, index) => {
                                    // Amankan nilai dari data pengguna
                                    const userUsed = user.storageUsed || 0;
                                    const userLimit = user.storageLimit || 0;
                                    
                                    // Hitung persentase per pengguna secara aman
                                    const userPercent = userLimit > 0 ? (userUsed / userLimit) * 100 : 0;
                                    
                                    return (
                                        <tr key={user.username || index}>
                                            <th scope="row">{index + 1}</th>
                                            <td>
                                                <span style={{ fontSize: '1.2em', marginRight: '5px' }}>
                                                    &#128193; 
                                                </span>
                                                <Link 
                                                    to={`/users/${user.username}`} 
                                                    style={{ color: '#007bff', textDecoration: 'underline', cursor: 'pointer', fontWeight: 'bold' }}
                                                >
                                                    {user.username || '(Tidak diketahui)'}
                                                </Link>
                                            </td>
                                            <td>{user.role || 'User'}</td>
                                            <td>
                                                {(user.fileCount || 0) > 0 ? `${user.fileCount} File/Item` : '(Kosong)'}
                                            </td>
                                            <td>
                                                {/* Gunakan variabel yang sudah di null-check */}
                                                <small>{formatBytes(userUsed)} / {formatBytes(userLimit)}</small>
                                                <div className="progress mt-1" style={{ height: '15px' }}>
                                                    <div 
                                                        className={`progress-bar ${userPercent > 80 ? 'bg-danger' : 'bg-info'}`} 
                                                        role="progressbar" 
                                                        style={{ width: `${userPercent}%` }} 
                                                        aria-valuenow={userPercent} 
                                                        aria-valuemin="0" 
                                                        aria-valuemax="100"
                                                    >
                                                        {/* userPercent sudah aman */}
                                                        {userPercent.toFixed(0)}%
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <button 
                                                    className="btn btn-sm btn-warning me-2"
                                                    onClick={() => handleEdit(user.username)}
                                                >
                                                    Edit
                                                </button>
                                                <button 
                                                    className="btn btn-sm btn-danger"
                                                    onClick={() => handleDelete(user.username)}
                                                >
                                                    Hapus
                                                </button>
                                            </td>
                                        </tr>
                                    )
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default UsersPage;