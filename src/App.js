// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import POSSystem from './components/POSSystem';
import ReturnPage from './components/ReturnPage'; // 👈 เพิ่มตรงนี้

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/pos" element={<POSSystem />} />
        <Route path="/return" element={<ReturnPage />} />
        {/* คุณสามารถเพิ่มหน้าอื่น ๆ ต่อไปได้ที่นี่ */}
      </Routes>
    </Router>
  );
}

export default App;
