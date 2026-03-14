import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Home from './pages/Home';
import Studio from './pages/Studio';
import History from './pages/History';
import CampaignEditor from './pages/CampaignEditor';
import './styles/App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Header />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/studio" element={<Studio />} />
            <Route path="/history" element={<History />} />
            <Route path="/editor/:id" element={<CampaignEditor />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
