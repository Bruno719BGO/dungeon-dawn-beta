import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          🗡️ DUNGEON DAWN
        </Link>
        
        <ul className="navbar-menu">
          {isAuthenticated ? (
            <>
              <li><Link to="/dashboard">Dashboard</Link></li>
              <li><Link to="/game">Jugar</Link></li>
              <li><Link to="/leaderboard">Ranking</Link></li>
              <li><Link to="/profile">Perfil</Link></li>
              <li className="navbar-user">
                <span>👤 {user?.username}</span>
              </li>
              <li>
                <button onClick={handleLogout} className="btn-logout">
                  Salir
                </button>
              </li>
            </>
          ) : (
            <>
              <li><Link to="/login">Iniciar Sesión</Link></li>
              <li><Link to="/register" className="btn-register">Registrarse</Link></li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;