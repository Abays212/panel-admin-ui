// src/pages/UsersPage.jsx - KODE FINAL DENGAN NAVIGASI (LINK)

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom'; 

const UsersPage = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null); 

    // Contoh data dummy tambahan (sampai API backend siap)
    const dummyUsers = [
        { username: 'abay', role: 'user', fileCount: 3, storage: '151.7 MB / 5 GB' },
        { username: 'admin', role: 'admin', fileCount: 0, storage: '50 MB / 5 GB' },
        { username: 'userbaru', role: 'user', fileCount: 12, storage: '5.2 GB / 10 GB' },
    ];

    const fetchUsers = async () => {
        setLoading(true);
        
        // --- Simulasi Fetch API ---
        setTimeout(() => {
            // Ganti dengan logika fetch yang sebenarnya dari 'http://localhost:5000/api/users'
            // Saat ini menggunakan dummy data
            setUsers(dummyUsers);
            setLoading(false);
            setError(null);
        }, 500);
        // --- Akhir Simulasi ---
    };

    useEffect(() => {
        fetchUsers();
    }, []); 
    
    // --- Logika Aksi Admin (handleDelete, handleEdit) ---
    const handleDelete = (username) => {
        if(window.confirm(`Apakah Anda yakin ingin menghapus pengguna ${username} dan semua datanya? (Aksi ini tidak dapat dibatalkan)`)) {
            console.log(`Menghapus pengguna: ${username}... (TODO: Panggil API DELETE)`);
            // TODO: Panggil API DELETE dan refresh fetchUsers
        }
    };
    
    const handleEdit = (username) => {
        console.log(`Mengedit pengguna: ${username}... (TODO: Tampilkan Modal Edit)`);
    };
    // --------------------------------------------------------

    if (loading) {
        return <div className="text-center mt-5">Memuat data pengguna...</div>;
    }
    
    return (
        <div className='p-4'>
            <h2 className="mb-4">Pengelolaan Pengguna & Monitoring Storage 💾</h2>

            <div className="card shadow-sm">
                <div className="card-header bg-light">
                    Daftar Pengguna ({users.length} total)
                </div>
                <div className="card-body">
                    {error && <div className="alert alert-danger">{error}</div>}
                    
                    <button className="btn btn-primary mb-3" onClick={() => console.log('Tambah Pengguna')}>
                        Tambah Pengguna Baru
                    </button>

                    <table className="table table-striped table-hover">
                        <thead className='table-dark'>
                            <tr>
                                <th scope="col">#</th>
                                <th scope="col">Username (Folder)</th>
                                <th scope="col">Role</th>
                                <th scope="col">Jumlah File</th>
                                <th scope="col">Penggunaan Storage</th> {/* Tambahkan kolom ini */}
                                <th scope="col">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="text-center">Belum ada pengguna terdaftar.</td>
                                </tr>
                            ) : (
                                users.map((user, index) => (
                                    <tr key={user.username}>
                                        <th scope="row">{index + 1}</th>
                                        <td>
                                            <Link 
                                                // ⚡️ PERBAIKAN RUTE: Menggunakan /users/username ⚡️
                                                to={`/users/${user.username}`} 
                                                className="fw-bold"
                                            >
                                            📁 {user.username}
                                            </Link>
                                        </td>
                                        <td>
                                            <span className={`badge ${user.role === 'admin' ? 'bg-danger' : 'bg-success'}`}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td>
                                            {user.fileCount > 0 ? <span className='fw-bold'>{user.fileCount} File/Item</span> : '(Kosong)'}
                                        </td>
                                        <td>
                                            {user.storage || 'N/A'}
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
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default UsersPage;