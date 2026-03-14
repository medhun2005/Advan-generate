import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import '../styles/Header.css';

function Header() {
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="logo">
          <h1>AdVantage Gen</h1>
          <span className="tagline">Automated Campaign Studio</span>
        </Link>

        <nav className="nav">
          <Link to="/" className={`nav-link ${isActive('/')}`}>
            Home
          </Link>
          <Link to="/studio" className={`nav-link ${isActive('/studio')}`}>
            Studio
          </Link>
          <Link to="/history" className={`nav-link ${isActive('/history')}`}>
            History
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default Header;
