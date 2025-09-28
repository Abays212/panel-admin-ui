// src/pages/MyUploadsPage.jsx

import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import io from 'socket.io-client';
import './MyUploadsPage.css';
// 🌟 PERBAIKAN KRITIS 1: Import useAuth
import { useAuth } from '../contexts/AuthContext'; 

// URL Konfigurasi (TIDAK BERUBAH)
const SOCKET_SERVER_URL = 'http://localhost:5000';
const API_MY_FILES_BASE_URL = 'http://localhost:5000/api/my-files';
const UPLOAD_BASE_URL = `${SOCKET_SERVER_URL}/uploads/`;

// --------------------------------------------------------
// --- KOMPONEN: FileIcon & FilePreviewModal (TIDAK BERUBAH) ---
// --------------------------------------------------------
const FileIcon = ({ file }) => {
    const [imageError, setImageError] = useState(false);

    const handleImageError = (e) => {
        e.target.onerror = null; 
        setImageError(true); 
    };
    
    const showThumbnail = file.canPreview && !imageError;

    return (
        <div className="file-icon-wrapper mb-2 d-flex justify-content-center align-items-center">
            {showThumbnail ? (
                <img 
                    src={file.url} 
                    alt={file.name} 
                    className="img-fluid file-thumbnail"
                    onError={handleImageError} 
                />
            ) : (
                <div className="file-icon-large">
                    {file.icon}
                </div>
            )}
        </div>
    );
};

const FilePreviewModal = ({ show, onClose, file, onDeleteSuccess }) => {
    if (!show || !file) return null;

    const isImage = file.type === 'Foto';

    const handleDeleteFromModal = async () => {
        if(window.confirm(`Yakin ingin menghapus file: ${file.name}? Ini tidak dapat dibatalkan.`)) {
            try {
                const response = await fetch(`${SOCKET_SERVER_URL}/api/delete/${file.owner}/${file.name}`, { 
                    method: 'DELETE' 
                });
                
                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({ message: 'Gagal menghapus dari server.' }));
                    throw new Error(errorData.message || `Status: ${response.status}`);
                }
                
                alert(`File ${file.name} berhasil dihapus.`);
                onClose(); 
                onDeleteSuccess(file.name); 
                
            } catch (error) {
                console.error('Error saat menghapus:', error);
                alert('Penghapusan gagal: ' + error.message);
            }
        }
    }

    return (
        <div className="custom-modal-backdrop" onClick={onClose}>
            <div className="custom-modal-content" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h5 className="modal-title text-truncate">{file.name}</h5>
                    <button type="button" className="btn-close" onClick={onClose}>&times;</button>
                </div>
                <div className="modal-body text-center p-3">
                    {isImage ? (
                        <img 
                            src={file.url} 
                            alt={file.name} 
                            style={{ maxWidth: '100%', maxHeight: '70vh', objectFit: 'contain' }} 
                            onError={(e) => { e.target.onerror = null; e.target.src = "placeholder-error-icon.png"; }} 
                        />
                    ) : (
                        <p className="text-danger">Pratinjau visual tidak tersedia untuk file bertipe **{file.type}**.</p>
                    )}
                </div>
                <div className="modal-footer d-flex justify-content-between">
                    <div>
                        <button className="btn btn-secondary me-2" onClick={onClose}>Tutup</button>
                        <button className="btn btn-danger" onClick={handleDeleteFromModal}>Hapus</button>
                    </div>
                    
                    <a href={`${SOCKET_SERVER_URL}/api/download/${file.owner}/${file.name}`} className="btn btn-info text-white" download>
                        Download ({file.size || 'N/A'})
                    </a>
                </div>
            </div>
        </div>
    );
};


const MyUploadsPage = () => {
    // ❌ PERBAIKAN KRITIS 2: Ganti pengambilan username dari localStorage/hardcode 
    // menjadi penggunaan useAuth untuk mendapatkan data user yang AKTIF.
    const { isAuthenticated, user } = useAuth();
    const activeUsername = user?.username?.toLowerCase() || ''; // Gunakan user yang aktif

    const [myFiles, setMyFiles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [socket, setSocket] = useState(null);
    const [previewFile, setPreviewFile] = useState(null); 
    
    // 1. Fungsi Pembantu: Mendapatkan ICON, TIPE, dan CLASS CSS (TIDAK BERUBAH)
    const getFileDetails = (fileName) => {
        const ext = fileName.split('.').pop().toLowerCase();
        const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext);

        if (isImage) return { icon: '📸', type: 'Foto', badgeClass: 'badge-foto', canPreview: true };
        if (['mp4', 'mov', 'avi', 'mkv'].includes(ext)) return { icon: '🎥', type: 'Video', badgeClass: 'badge-video', canPreview: false };
        if (['pdf', 'doc', 'docx', 'txt', 'xlsx', 'zip', 'rar'].includes(ext)) return { icon: '📄', type: 'Dokumen', badgeClass: 'badge-dokumen', canPreview: false };
        return { icon: '📁', type: 'Lainnya', badgeClass: 'bg-secondary', canPreview: false }; 
    };
    
    const handlePreview = (file) => {
        setPreviewFile(file); 
    };

    // 2. Fungsi untuk Mengambil Data File (GET dari Backend)
    const fetchMyFiles = useCallback(async () => {
        // Hentikan fetch jika user tidak valid
        if (!activeUsername) {
            setLoading(false);
            setMyFiles([]);
            return;
        }

        setLoading(true);
        setError(null); 
        
        try {
            // 🌟 PERBAIKAN KRITIS 3: Menggunakan activeUsername yang baru
            const response = await fetch(`${API_MY_FILES_BASE_URL}/${activeUsername}`); 
            
            if (!response.ok) {
                const errorStatus = response.status;
                const errorData = await response.json().catch(() => ({ message: 'Gagal memuat data.' }));
                throw new Error(`Status: ${errorStatus}. ${errorData.message || 'Gagal memuat data dari server.'}`);
            }

            const data = await response.json();
            
            const filesWithDetails = data.map(file => {
                const details = getFileDetails(file.name);
                // Pastikan file owner selalu menggunakan activeUsername jika data dari backend tidak ada
                const fileOwner = file.owner?.toLowerCase() || activeUsername; 

                return {
                    ...file,
                    owner: fileOwner, 
                    url: `${UPLOAD_BASE_URL}${fileOwner}/${file.name}`, // URL harus menggunakan folder pemilik yang benar
                    icon: details.icon,
                    type: details.type, 
                    badgeClass: details.badgeClass,
                    canPreview: details.canPreview
                };
            });

            setMyFiles(filesWithDetails.sort((a, b) => new Date(b.uploaded) - new Date(a.uploaded)));
            setError(null);

        } catch (err) {
            console.error('Gagal mengambil file dari server:', err);
            setError(`Gagal memuat data folder Anda. ${err.message}.`);
        } finally {
            setLoading(false);
        }
    // 🌟 PERBAIKAN KRITIS 4: Tambahkan activeUsername sebagai dependency
    }, [activeUsername]); 


    // 3. Efek untuk Socket.IO dan Initial Data Fetch
    useEffect(() => {
        // Jangan fetch jika tidak ada username
        if(!activeUsername) return; 

        fetchMyFiles(); 

        const newSocket = io(SOCKET_SERVER_URL); 
        setSocket(newSocket);
        
        newSocket.on('connect', () => {
            // Gunakan activeUsername
            if(activeUsername) newSocket.emit('user_logged_in', { username: activeUsername });
        });

        // Listener: File berhasil diunggah (Real-time update)
        newSocket.on('fileUploaded', (fileData) => {
            if (fileData.owner.toLowerCase() === activeUsername) {
                const details = getFileDetails(fileData.name);
                const fileOwner = fileData.owner?.toLowerCase() || activeUsername;
                const newFile = {
                    ...fileData, 
                    owner: fileOwner,
                    url: `${UPLOAD_BASE_URL}${fileOwner}/${fileData.name}`, 
                    icon: details.icon,
                    type: details.type,
                    badgeClass: details.badgeClass,
                    canPreview: details.canPreview
                };
                setMyFiles(prev => [newFile, ...prev]); 
            }
        });

        // Listener: File berhasil dihapus (update data)
        newSocket.on('fileDeleted', (fileData) => {
            if (fileData.owner.toLowerCase() === activeUsername) {
                fetchMyFiles(); 
            }
        });

        return () => {
            newSocket.close();
        };
    // 🌟 PERBAIKAN KRITIS 5: Tambahkan activeUsername sebagai dependency
    }, [activeUsername, fetchMyFiles]); 

    
    // Gunakan activeUsername di fungsi-fungsi ini juga
    const handleDownload = (fileName) => {
        const downloadUrl = `${SOCKET_SERVER_URL}/api/download/${activeUsername}/${fileName}`;
        window.open(downloadUrl, '_blank');
    };
    
    const handleDelete = async (fileName) => {
        if(window.confirm(`Yakin ingin menghapus file: ${fileName}?`)) {
            try {
                // Gunakan activeUsername
                const response = await fetch(`${SOCKET_SERVER_URL}/api/delete/${activeUsername}/${fileName}`, { 
                    method: 'DELETE' 
                });
                
                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({ message: 'Gagal menghapus dari server.' }));
                    throw new Error(errorData.message || `Status: ${response.status}`);
                }
                
                setMyFiles(prevFiles => prevFiles.filter(file => file.name !== fileName));
                alert(`File ${fileName} berhasil dihapus.`);
                
            } catch (error) {
                console.error('Error saat menghapus:', error);
                alert('Penghapusan gagal: ' + error.message);
            }
        }
    }

    const handleDeleteSuccessFromModal = (deletedFileName) => {
        setMyFiles(prevFiles => prevFiles.filter(file => file.name !== deletedFileName));
    };

    // ------------------------------------------------------------------
    // RENDER UTAMA 
    // ------------------------------------------------------------------

    // Tampilkan pesan jika belum login
    if (!isAuthenticated) {
        return (
            <div className="alert alert-danger mt-5 text-center">
                Anda harus **Login** untuk melihat folder file Anda.
            </div>
        );
    }
    
    if (loading) {
        return <div className="text-center mt-5"><div className="spinner-border text-primary" role="status"><span className="visually-hidden">Loading...</span></div><p>Memuat data file untuk **{activeUsername}**...</p></div>;
    }

    if (error) {
        return <div className="alert alert-danger mt-5 text-center">**Error:** {error}</div>;
    }

    return (
        <div className="container mt-4 my-uploads-container"> 
            
            {/* Render Modal Pratinjau */}
            <FilePreviewModal 
                show={!!previewFile} 
                onClose={() => setPreviewFile(null)} 
                file={previewFile}
                onDeleteSuccess={handleDeleteSuccessFromModal}
            />

            {/* Header */}
            <div className='d-flex justify-content-between align-items-center'>
                <h2>File Saya (Upload)</h2>
                <span className={`badge ${socket?.connected ? 'bg-success' : 'bg-secondary'}`}>
                    Koneksi Server: {socket?.connected ? 'Online' : 'Offline'}
                </span>
            </div>
            
            <p className="text-muted mb-3">
                Kelola dan lihat semua foto, video, atau file lain yang telah Anda unggah. 
                {/* 🌟 PERBAIKAN KRITIS 6: Tampilkan username yang benar */}
                <span className='fw-bold ms-2'>({myFiles.length} item ditemukan di folder {activeUsername})</span>
            </p>
            
            {/* Link ke Halaman Upload */}
            <div className="card p-3 mb-4 shadow-sm upload-card"> 
                <h5 className='mb-3'>Unggah File Baru</h5>
                <Link 
                    to="/upload" 
                    className="btn btn-success" 
                >
                    <i className="bi bi-cloud-arrow-up-fill me-2"></i> Pergi ke Halaman Upload
                </Link>
            </div>
            
            {/* DAFTAR FILE */}
            {myFiles.length === 0 ? (
                <div className="alert alert-info text-center mt-4">
                    Anda belum mengunggah file apa pun ke folder **{activeUsername}**.
                </div>
            ) : (
                <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-6 g-3 file-grid-container">
                    {myFiles.map((file) => (
                        <div className="col" key={file.name}>
                            <div className="card h-100 shadow-sm file-card" 
                                    title={file.name}
                                    onClick={() => handlePreview(file)}> 
                                
                                <div className="card-body p-2 text-center d-flex flex-column align-items-center">
                                    
                                    <FileIcon file={file} />

                                    {/* Nama File */}
                                    <small className="card-text file-name mt-2 text-truncate w-100 px-1">
                                        {file.name}
                                    </small>
                                    
                                    {/* Badge Tipe */}
                                    <span className={`badge ${file.badgeClass} mt-1`}>{file.type}</span>
                                    
                                    {/* Info Ukuran & Tanggal */}
                                    <div className='file-details mt-2 w-100'>
                                        <small className="text-muted d-block">{file.size}</small>
                                        <small className="text-muted d-block">{file.uploaded}</small>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyUploadsPage;