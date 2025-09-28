// src/pages/Upload.jsx - Perbaikan Akhir untuk Koneksi dan Error 401

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import io from 'socket.io-client';

// URL Konfigurasi
const SOCKET_SERVER_URL = 'http://localhost:5000'; 
const API_UPLOAD_URL = `${SOCKET_SERVER_URL}/api/upload`; 

const Upload = () => {
    
    // Logika Otentikasi
    const userStorage = localStorage.getItem('user');
    let username = 'guest';
    let isAuthenticated = false;

    try {
        if (userStorage) {
            const userData = JSON.parse(userStorage);
            // Pastikan username ada dan tidak kosong
            if (userData && userData.username) { 
                username = userData.username.toLowerCase(); 
                isAuthenticated = true;
            }
        }
    } catch (e) {
        console.error("Gagal parse user data dari Local Storage", e);
    }

    const [selectedFile, setSelectedFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    const [statusMessage, setStatusMessage] = useState(
        isAuthenticated 
            ? `Halo **${username}**. Mencoba menghubungkan ke server...` 
            : '❌ Anda harus login untuk mengunggah file.'
    );
    const [isError, setIsError] = useState(!isAuthenticated); 
    const [isSocketConnected, setIsSocketConnected] = useState(false);

    // Socket Reference
    const socketRef = useRef(null); 
    const navigate = useNavigate();

    // Inisialisasi Socket.IO
    useEffect(() => {
        if (!isAuthenticated) {
            // Jika tidak login, set pesan error login
            setStatusMessage('❌ Anda harus login untuk mengunggah file.');
            setIsError(true);
            return;
        }
        
        // Pencegahan re-inisialisasi
        if (socketRef.current && socketRef.current.connected) {
            socketRef.current.emit('user_logged_in', { username });
            return;
        }

        const newSocket = io(SOCKET_SERVER_URL, {
            transports: ['websocket', 'polling'], 
            reconnectionAttempts: 10,
            reconnectionDelay: 1000, 
            timeout: 20000,
            // FIX: Mengatasi 'WebSocket closed before connection'
            forceNew: true 
        }); 
        
        socketRef.current = newSocket; 

        newSocket.on('connect', () => {
            setIsSocketConnected(true);
            newSocket.emit('user_logged_in', { username }); 
            setStatusMessage(`Status Server: **Online**! Halo **${username}**, pilih file untuk memulai.`);
            setIsError(false);
        });
        
        newSocket.on('disconnect', (reason) => {
            setIsSocketConnected(false);
            setStatusMessage(`❌ Server Socket **OFFLINE**. Koneksi terputus. Alasan: ${reason}.`);
            setIsError(true);
        });
        
        newSocket.on('connect_error', (error) => {
            console.error("Socket Connect Error:", error);
            setIsSocketConnected(false);
            setStatusMessage(`❌ Error Koneksi Socket.IO. Pastikan server backend berjalan di ${SOCKET_SERVER_URL}.`);
            setIsError(true);
        });

        newSocket.on('error', (error) => {
            console.error("Socket Error (General):", error);
        });

        newSocket.on('fileUploaded', (fileData) => {
            if (fileData.owner.toLowerCase() === username) {
                setStatusMessage(`✅ File '${fileData.name}' berhasil diunggah! Mengalihkan...`);
                setUploading(false);
                setTimeout(() => navigate('/my-uploads'), 1000); 
            }
        });

        return () => {
            if (socketRef.current) {
                socketRef.current.close();
                socketRef.current = null;
            }
        };
    }, [isAuthenticated, username, navigate]);


    const handleFileChange = (e) => {
        if (e.target.files.length === 0) return;
        setSelectedFile(e.target.files[0]);
        setStatusMessage(`File dipilih: ${e.target.files[0].name}. Siap diunggah.`);
        setIsError(false);
    };

    // --- 2. Fungsi Upload (handleUpload) ---
    const handleUpload = useCallback(() => {
        
        if (!selectedFile) return alert('Pilih file terlebih dahulu.');
        
        if (!isAuthenticated || username === 'guest') {
            alert('Upload dibatalkan. Anda belum login atau user tidak valid.');
            setStatusMessage('❌ Upload dibatalkan. Sesi login tidak ditemukan. Silakan Logout dan Login ulang.');
            setIsError(true);
            return;
        }

        setUploading(true);
        setUploadProgress(0);
        setStatusMessage(`Memulai pengunggahan file: ${selectedFile.name}...`);
        setIsError(false);

        const formData = new FormData();
        formData.append('file', selectedFile); 

        const xhr = new XMLHttpRequest();
        
        // Listener Progress
        xhr.upload.addEventListener('progress', (event) => {
            if (event.lengthComputable) {
                const percent = Math.round((event.loaded / event.total) * 100);
                setUploadProgress(percent);
                setStatusMessage(`Mengunggah: ${percent}%...`);
            }
        });

        // Listener Selesai/Error
        xhr.addEventListener('load', () => {
            setUploading(false);
            setUploadProgress(100); 
            
            let responseData = { message: `Gagal memproses file. Status: ${xhr.status}.` };
            try { 
                if (xhr.responseText) {
                    responseData = JSON.parse(xhr.responseText); 
                }
            } catch (e) { /* ignore parse error */ }

            if (xhr.status >= 200 && xhr.status < 300) {
                setStatusMessage(`Upload Selesai (100%). Menunggu konfirmasi server...`);
                setSelectedFile(null); 
            } else {
                let errorMessage = responseData.message || `Upload Gagal. Status HTTP: ${xhr.status}.`;
                
                // FIX: Penanganan Error 401 yang lebih jelas
                if (xhr.status === 401) {
                    errorMessage = '❌ Otorisasi Gagal (401). Server tidak dapat memverifikasi user Anda. Pastikan sesi login masih aktif.';
                }

                alert(`Upload Gagal: ${errorMessage}.`);
                setStatusMessage(`❌ Error Upload: ${errorMessage}`);
                setIsError(true);
                setUploadProgress(0);
            }
        });
        
        xhr.addEventListener('error', () => {
            setUploading(false);
            const msg = '❌ Error Jaringan: Gagal terhubung ke server. Periksa koneksi backend.';
            setStatusMessage(msg);
            setIsError(true);
            setUploadProgress(0);
            alert(msg); 
        });

        // 🚀 INI ADALAH KUNCI UNTUK MENGIRIM OWNER KE SERVER
        xhr.open('POST', API_UPLOAD_URL); 
        xhr.setRequestHeader('X-File-Owner', username);
        xhr.send(formData);
    }, [selectedFile, isAuthenticated, username]); 


    // ------------------------------------------------------------------
    // RENDER JSX
    // ------------------------------------------------------------------

    return (
        <div className="container mt-5">
            <div className='d-flex justify-content-between align-items-center'>
                <h2 className="mb-4">Unggah File Baru</h2>
                <div className="text-end mb-3">
                    Koneksi Socket: 
                    <span className={`badge ms-2 ${isSocketConnected ? 'bg-success' : 'bg-secondary'}`}>
                        {isSocketConnected ? 'Online' : 'Offline'}
                    </span>
                </div>
            </div>
            
            {/* Pesan Status/Error */}
            {statusMessage && (
                <div className={`alert ${isError ? 'alert-danger' : 'alert-info'}`} role="alert">
                    {statusMessage.includes('**') ? <div dangerouslySetInnerHTML={{ __html: statusMessage.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} /> : statusMessage}
                </div>
            )}

            {/* Form Upload */}
            <div className="card p-4 mb-4">
                <h5 className="card-title">Pilih File:</h5>
                <div className="input-group mb-3">
                    <input
                        type="file"
                        className="form-control"
                        onChange={handleFileChange}
                        disabled={uploading || !isAuthenticated}
                    />
                </div>
                
                {/* Progress Bar */}
                {(uploading || uploadProgress > 0) && (
                    <div className="progress mb-3">
                        <div
                            className="progress-bar"
                            role="progressbar"
                            style={{ width: `${uploadProgress}%` }}
                            aria-valuenow={uploadProgress}
                            aria-valuemin="0"
                            aria-valuemax="100"
                        >
                            {uploadProgress}%
                        </div>
                    </div>
                )}
                
                <button 
                    className="btn btn-primary btn-lg"
                    onClick={handleUpload}
                    // Disable jika tidak login, tidak ada file, atau socket offline
                    disabled={uploading || !selectedFile || !isAuthenticated || !isSocketConnected}
                >
                    {uploading ? `Mengunggah... (${uploadProgress}%)` : 'Mulai Unggah'}
                </button>
                <small className="form-text text-muted mt-2">
                    Pemilik file akan diatur ke: **{username || 'N/A'}**.
                </small>
            </div>

            <Link 
                to="/my-uploads" 
                className="btn btn-link mt-3 text-muted" 
            >
                &larr; Kembali ke Daftar File
            </Link>
        </div>
    );
};

export default Upload;