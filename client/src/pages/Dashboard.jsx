import React, { useContext, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { gameAPI } from '../utils/api';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [savedProgress, setSavedProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadProgress();
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const response = await authAPI.getProfile();
      updateUserStats(response.data);
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const loadProgress = async () => {
    try {
      const response = await gameAPI.loadProgress();
      setSavedProgress(response.data);
    } catch (error) {
      console.log('No hay progreso guardado');
    } finally {
      setLoading(false);
    }
  };

  const handleNewGame = () => {
    navigate('/game?new=true');
  };

  const handleContinue = () => {
    navigate('/game');
  };

  return (
    <div className="dashboard">
      <div className="dashboard-container">
        <div className="welcome-section">
          <h1>¡Bienvenido, {user?.username}! 🗡️</h1>
          <p className="subtitle">Prepárate para tu próxima aventura</p>
        </div>

        <div className="dashboard-grid">
          {/* Stats Card */}
          <div className="card stats-card">
            <h2>📊 Tus Estadísticas</h2>
            <div className="stats-grid">
              <div className="stat-item">
                <span className="stat-icon">🏆</span>
                <div>
                  <p className="stat-value">{user?.totalScore || 0}</p>
                  <p className="stat-label">Puntuación Total</p>
                </div>
              </div>
              <div className="stat-item">
                <span className="stat-icon">🏰</span>
                <div>
                  <p className="stat-value">{user?.highestFloor || 1}</p>
                  <p className="stat-label">Piso Más Alto</p>
                </div>
              </div>
              <div className="stat-item">
                <span className="stat-icon">⚔️</span>
                <div>
                  <p className="stat-value">{user?.enemiesDefeated || 0}</p>
                  <p className="stat-label">Enemigos Derrotados</p>
                </div>
              </div>
              <div className="stat-item">
                <span className="stat-icon">👹</span>
                <div>
                  <p className="stat-value">{user?.bossesDefeated || 0}</p>
                  <p className="stat-label">Jefes Derrotados</p>
                </div>
              </div>
            </div>
          </div>

          {/* Game Actions Card */}
          <div className="card actions-card">
            <h2>🎮 Jugar</h2>
            
            {loading ? (
              <p>Cargando...</p>
            ) : (
              <>
                {savedProgress ? (
                  <div className="saved-progress">
                    <p className="progress-info">
                      Tienes una partida guardada en el <strong>Piso {savedProgress.currentFloor}</strong>
                    </p>
                    <div className="progress-details">
                      <span>❤️ Vida: {savedProgress.playerHealth}/5</span>
                      <span>🎯 Puntos: {savedProgress.score}</span>
                    </div>
                    <button onClick={handleContinue} className="btn btn-primary btn-large">
                      Continuar Partida
                    </button>
                  </div>
                ) : (
                  <p className="no-progress">No tienes partidas guardadas</p>
                )}

                <button onClick={handleNewGame} className="btn btn-secondary btn-large">
                  Nueva Partida
                </button>
              </>
            )}
          </div>

          {/* Quick Links Card */}
          <div className="card links-card">
            <h2>🔗 Enlaces Rápidos</h2>
            <div className="quick-links">
              <Link to="/leaderboard" className="quick-link">
                <span>🏆</span>
                <div>
                  <h3>Ranking Global</h3>
                  <p>Compara tu puntuación</p>
                </div>
              </Link>
              <Link to="/profile" className="quick-link">
                <span>👤</span>
                <div>
                  <h3>Mi Perfil</h3>
                  <p>Ver detalles completos</p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;