import React from 'react';
import { Routes, Route } from "react-router-dom";
import Home from './components/Home';
import './App.css';
import FiltersPage from './components/FiltersPage';
import PrivacyNote from './components/PrivacyNote';

function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/filters" element={<FiltersPage />} />
      </Routes>
      <PrivacyNote />
    </>
  );
}

export default App;
