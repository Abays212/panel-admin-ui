// src/pages/ActivityLogPage.jsx

import React from 'react';

const ActivityLogPage = () => {
  return (
    <div className="container mt-4">
      <h2>Rekap Aktivitas</h2>
      <p className="text-muted">Lihat riwayat login, upload, edit, dan aktivitas penting lainnya.</p>
      
      {/* Di sini Anda bisa menambahkan list atau tabel log aktivitas */}
      <div className="alert alert-warning mt-4">
        Log aktivitas akan ditampilkan di sini. Data mencakup beberapa bulan terakhir.
      </div>
    </div>
  );
};

export default ActivityLogPage;