// src/pages/RegisterPage.jsx

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './Auth.css'; 
// Hapus impor useAuth jika Anda tidak menggunakannya lagi.
// const { addUser } = useAuth(); tidak akan digunakan untuk API.

const RegisterPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  
  // Hapus baris ini: const { addUser } = useAuth();

  const handleRegister = async (e) => { // Ubah menjadi async
    e.preventDefault();
    setError(''); // Bersihkan pesan error sebelumnya

    // Validasi input
    if (!username || !password) {
      setError('Username dan password tidak boleh kosong.');
      return;
    }

    try {
        // Panggil API register di backend
        const response = await fetch('http://localhost:5000/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password }),
        });

        const data = await response.json();

        if (response.ok) { // Server merespons dengan status 201 (Created)
            // Pendaftaran berhasil, arahkan ke halaman Login
            navigate('/login', { replace: true });
        } else {
            // Pendaftaran gagal (status 409 Conflict atau 400 Bad Request)
            setError(data.message || 'Pendaftaran gagal karena masalah server.');
        }

    } catch (err) {
        // Error jika server mati atau koneksi putus
        console.error("Kesalahan koneksi:", err);
        setError('Pendaftaran gagal. Server backend tidak dapat dihubungi (http://localhost:5000).');
    }
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card">
            <div className="card-header text-center">
              <h3>Daftar Akun</h3>
            </div>
            <div className="card-body">
              <form onSubmit={handleRegister}>
                {error && <div className="alert alert-danger">{error}</div>}
                <div className="mb-3">
                  <label htmlFor="username">Username</label>
                  <input
                    type="text"
                    className="form-control"
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="password">Password</label>
                  <input
                    type="password"
                    className="form-control"
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-primary w-100 mb-3">
                  Daftar
                </button>
              </form>
            </div>
            <div className="card-footer text-center">
              Sudah punya akun? <Link to="/login">Login di sini</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;