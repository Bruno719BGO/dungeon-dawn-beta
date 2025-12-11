import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

const Home = () => {
  return (
    <div className="home">
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">
            🗡️ DUNGEON DAWN
          </h1>
          <p className="hero-subtitle">
            Aventúrate en las mazmorras más oscuras
          </p>
          <p className="hero-description">
            Combate enemigos, derrota jefes poderosos y conquista cada piso. 
            ¿Tienes lo necesario para llegar hasta el final?
          </p>
          
          <div className="hero-buttons">
            <Link to="/register" className="btn btn-primary">
              Comenzar Aventura
            </Link>
            <Link to="/login" className="btn btn-secondary">
              Iniciar Sesión
            </Link>
          </div>

          <div className="features">
            <div className="feature">
              <span className="feature-icon">⚔️</span>
              <h3>Combate Épico</h3>
              <p>Sistema de combate fluido y desafiante</p>
            </div>
            <div className="feature">
              <span className="feature-icon">🏆</span>
              <h3>Ranking Global</h3>
              <p>Compite con jugadores de todo el mundo</p>
            </div>
            <div className="feature">
              <span className="feature-icon">👹</span>
              <h3>Jefes Épicos</h3>
              <p>Enfrenta jefes únicos en cada piso</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;