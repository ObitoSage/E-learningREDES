import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/useAuth';
import { useState } from 'react';
import type { FormEvent } from 'react';
import '../styles/Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    // TODO: Implementar búsqueda
    console.log('Buscando:', searchQuery);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getRoleName = (role: string) => {
    const roles: Record<string, string> = {
      admin: 'Administrador',
      professor: 'Profesor',
      student: 'Alumno'
    };
    return roles[role] || role;
  };

  const getRoleColor = (role: string) => {
    const colors: Record<string, string> = {
      admin: '#e53e3e',
      professor: '#3182ce',
      student: '#38a169'
    };
    return colors[role] || '#667eea';
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-content">
          {/* Logo */}
          <Link to="/" className="navbar-logo">
            <div className="logo-icon">✈️</div>
            <span className="logo-text">Air Learning</span>
          </Link>

          {/* Search Bar - Desktop */}
          {user && (
            <div className="navbar-search-desktop">
              <form onSubmit={handleSearch}>
                <div className="search-wrapper">
                  <svg className="search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    type="text"
                    placeholder="Buscar cursos..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="search-input"
                  />
                </div>
              </form>
            </div>
          )}

          {/* Navigation Links - Desktop */}
          <div className="navbar-links">
            {user ? (
              <>
                <Link to="/dashboard" className="nav-link">
                  📚 Mis Cursos
                </Link>

                {/* Profile Menu */}
                <div className="profile-menu-container">
                  <button
                    onClick={() => setShowProfileMenu(!showProfileMenu)}
                    className="profile-button"
                  >
                    <div 
                      className="profile-avatar"
                      style={{ backgroundColor: getRoleColor(user.role) }}
                    >
                      {user.firstName.charAt(0).toUpperCase()}
                    </div>
                    <svg className="profile-arrow" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>

                  {showProfileMenu && (
                    <>
                      <div className="menu-overlay" onClick={() => setShowProfileMenu(false)} />
                      <div className="profile-dropdown">
                        <div className="profile-header">
                          <p className="profile-name">{user.firstName} {user.lastName}</p>
                          <p className="profile-email">{user.email}</p>
                          <span 
                            className="profile-role"
                            style={{ backgroundColor: getRoleColor(user.role) }}
                          >
                            {getRoleName(user.role)}
                          </span>
                        </div>
                        <div className="profile-divider" />
                        <Link to="/dashboard" className="menu-item" onClick={() => setShowProfileMenu(false)}>
                          <svg className="menu-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                          </svg>
                          Dashboard
                        </Link>
                        <button onClick={handleLogout} className="menu-item menu-item-logout">
                          <svg className="menu-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                          </svg>
                          Cerrar Sesión
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="nav-link">
                  Iniciar Sesión
                </Link>
                <Link to="/login" className="nav-button">
                  Registrarse
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          {user && (
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="mobile-menu-button"
            >
              <svg className="menu-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {showMobileMenu ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Menu */}
      {showMobileMenu && user && (
        <div className="mobile-menu">
          <div className="mobile-menu-content">
            {/* Mobile Search */}
            <form onSubmit={handleSearch} className="mobile-search">
              <input
                type="text"
                placeholder="Buscar cursos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="mobile-search-input"
              />
            </form>

            <Link
              to="/dashboard"
              className="mobile-menu-link"
              onClick={() => setShowMobileMenu(false)}
            >
              📚 Mis Cursos
            </Link>

            <div className="mobile-profile-info">
              <p className="mobile-profile-name">{user.firstName} {user.lastName}</p>
              <p className="mobile-profile-role">{getRoleName(user.role)}</p>
            </div>

            <button onClick={handleLogout} className="mobile-logout-button">
              Cerrar Sesión
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
