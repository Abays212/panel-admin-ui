// src/pages/UserDetailPage.jsx - KOMPONEN FINAL

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom'; 
import io from 'socket.io-client'; // 🌟 Tambahkan Socket.IO

// Ganti dengan URL server backend Anda
const SOCKET_SERVER_URL = 'http://localhost:5000'; 
// Asumsi API endpoint untuk file
const API_BASE_URL = 'http://localhost:5000/api'; 

const UserDetailPage = () => {
    const { username } = useParams();
    const navigate = useNavigate();

    const [userFiles, setUserFiles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // 🌟 State untuk Data Real-time (Storage & Status Koneksi)
    const [realTimeData, setRealTimeData] = useState({ 
        totalFiles: 0, 
        usedStorage: 'N/A', 
        status: 'Connecting',
        limit: 'N/A'
    });

    const [socket, setSocket] = useState(null);

    // 1. Fungsi Utama untuk Mengambil Data File (Simulasi)
    const fetchFiles = useCallback(() => {
        setLoading(true);

        // TODO: Ganti ini dengan Panggilan API REST ke backend
        // Contoh: axios.get(`${API_BASE_URL}/admin/users/${username}/files`)
        setTimeout(() => {
            try {
                let data = [];
                // Simulasi data berdasarkan username
                if (username === 'abay') {
                    data = [
                        { name: 'photo_profile.jpg', size: '1.2 MB', type: 'Foto', uploaded: '2025-09-20' },
                        { name: 'video_liburan_bali.mp4', size: '150.5 MB', type: 'Video', uploaded: '2025-09-25' },
                        { name: 'dokumen_penting.pdf', size: '50 KB', type: 'Dokumen', uploaded: '2025-09-26' },
                    ];
                } 
                
                setUserFiles(data);
                setError(null);
            } catch (err) {
                setError('Gagal memuat data file.');
                setUserFiles([]);
            } finally {
                setLoading(false);
            }
        }, 800); 
    }, [username]);

    // 2. Efek untuk Koneksi Socket.IO
    useEffect(() => {
        // Panggil fungsi fetchFiles saat komponen dimuat atau username berubah
        fetchFiles(); 

        // Inisialisasi Socket.IO
        const newSocket = io(SOCKET_SERVER_URL, {
            query: { targetUser: username, role: 'admin' } 
        });

        setSocket(newSocket);

        // Listener untuk update Storage Real-time
        newSocket.on('storageUpdate', (data) => {
            setRealTimeData(prev => ({ ...prev, ...data }));
        });

        // Listener Status Koneksi
        newSocket.on('connect', () => {
            setRealTimeData(prev => ({ ...prev, status: 'Online' }));
        });
        newSocket.on('disconnect', () => {
            setRealTimeData(prev => ({ ...prev, status: 'Disconnected' }));
        });
        newSocket.on('connect_error', () => {
            setRealTimeData(prev => ({ ...prev, status: 'Connection Error' }));
        });


        // Cleanup function (PENTING untuk mencegah kebocoran memori)
        return () => newSocket.close();
    }, [username, fetchFiles]);
    
    // 3. Fungsi Aksi Admin (Hapus, Download, Refresh)
    const handleDeleteFile = (fileName) => {
        if(window.confirm(`Yakin ingin menghapus file: ${fileName} milik ${username}?`)) {
            console.log(`Mengirim perintah DELETE file ${fileName} ke backend...`);
            // TODO: Kirim permintaan DELETE/POST ke API backend (bukan Socket.IO untuk DELETE)
            
            // Simulasi penghapusan dari state setelah sukses
            setUserFiles(userFiles.filter(file => file.name !== fileName));
            // Minta update real-time dari server setelah aksi
            socket?.emit('adminAction', { targetUser: username, action: 'refreshStorage' }); 
        }
    }
    
    const handleDownloadAll = () => {
         // TODO: Implementasi logika untuk memicu download zip dari backend
         alert(`Memicu download ZIP semua file untuk ${username}...`);
    };
    
    const handleRefreshStorage = () => {
         // Minta update real-time dari server
         socket?.emit('adminAction', { targetUser: username, action: 'refreshStorage' }); 
         alert('Meminta update real-time storage dari server...');
    };

    // 4. Tampilan Loading dan Error
    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ height: '70vh' }}>
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p className="ms-3">Memuat data folder untuk pengguna **{username}**...</p>
            </div>
        );
    }
    
    if (error) {
        return <div className="alert alert-danger mt-5">Error: {error}</div>;
    }

    // 5. Tampilan Utama
    return (
        <div className="p-4">
            <button className="btn btn-outline-secondary btn-sm mb-4" onClick={() => navigate(-1)}>
                &larr; Kembali ke Daftar Pengguna
            </button>
            
            <div className='d-flex justify-content-between align-items-center mb-4'>
                <h2 className="m-0">
                    <span className="text-muted fw-light">Monitoring Folder:</span> 
                    <span className="text-primary ms-2">{username}</span>
                </h2>
            </div>

            {/* KARTU MONITORING REAL-TIME (SOCKET.IO) */}
            <div className='row mb-4'>
                <div className='col-md-4'>
                    <div className={`card shadow-sm text-white ${realTimeData.status === 'Online' ? 'bg-success' : 'bg-danger'}`}>
                        <div className='card-body'>
                            <h5 className='card-title'>Status Koneksi</h5>
                            <p className='card-text fw-bold'>{realTimeData.status}</p>
                        </div>
                    </div>
                </div>
                <div className='col-md-4'>
                    <div className='card shadow-sm bg-info text-white'>
                        <div className='card-body'>
                            <h5 className='card-title'>Total File Aktif</h5>
                            <p className='card-text fw-bold'>{realTimeData.totalFiles}</p>
                        </div>
                    </div>
                </div>
                <div className='col-md-4'>
                    <div className='card shadow-sm bg-warning text-dark'>
                        <div className='card-body'>
                            <h5 className='card-title'>Storage Terpakai</h5>
                            <p className='card-text fw-bold'>{realTimeData.usedStorage} / {realTimeData.limit}</p>
                        </div>
                    </div>
                </div>
            </div>
            {/* AKHIR KARTU MONITORING */}

            {/* AKSI DAN DAFTAR FILE */}
            <div className="card shadow-lg">
                <div className="card-header bg-light d-flex justify-content-between align-items-center">
                    <h5 className='m-0'>Kelola File ({userFiles.length} item)</h5>
                    <div className='d-flex gap-2'>
                        <button className="btn btn-sm btn-outline-secondary" onClick={handleRefreshStorage}>
                            <i className="bi bi-arrow-clockwise me-1"></i> Refresh Storage
                        </button>
                        <button className="btn btn-primary btn-sm" onClick={handleDownloadAll}>
                            <i className="bi bi-download me-1"></i> Download Semua (.zip)
                        </button>
                        <button className="btn btn-success btn-sm">
                            <i className="bi bi-upload me-1"></i> Upload File Baru
                        </button>
                    </div>
                </div>
                
                <div className="card-body p-0">
                    {userFiles.length === 0 ? (
                        <div className="alert alert-info m-4 text-center" role="alert">
                            Folder **{username}** saat ini kosong.
                        </div>
                    ) : (
                        <table className="table table-striped table-hover mb-0">
                            <thead className='table-light'>
                                <tr>
                                    <th style={{ width: '5%' }}>#</th>
                                    <th>Nama File</th>
                                    <th>Tipe</th>
                                    <th>Ukuran</th>
                                    <th>Tanggal Upload</th>
                                    <th style={{ width: '15%' }}>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {userFiles.map((file, index) => (
                                    <tr key={index}>
                                        <td>{index + 1}</td>
                                        <td>
                                            <span style={{ marginRight: '5px' }}>
                                                {file.type === 'Foto' ? '📸' : file.type === 'Video' ? '🎥' : '📄'}
                                            </span> 
                                            <strong>{file.name}</strong>
                                        </td>
                                        <td>
                                            <span className={`badge ${file.type === 'Video' ? 'bg-danger' : file.type === 'Foto' ? 'bg-primary' : 'bg-secondary'}`}>
                                                {file.type}
                                            </span>
                                        </td>
                                        <td>{file.size}</td>
                                        <td>{file.uploaded}</td>
                                        <td>
                                            <button className="btn btn-info btn-sm me-2 text-white" title="Download">
                                                <i className="bi bi-download"></i>
                                            </button>
                                            <button 
                                                className="btn btn-danger btn-sm" 
                                                title="Hapus Permanen"
                                                onClick={() => handleDeleteFile(file.name)}
                                            >
                                                <i className="bi bi-trash"></i>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

export default UserDetailPage;