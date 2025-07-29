import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css'; // <- เชื่อมไฟล์ Tailwind
import App from './App'; // <- นำเข้า App หลัก

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App /> {/* ← ใส่คอมโพเนนต์หลัก */}
  </React.StrictMode>
);
