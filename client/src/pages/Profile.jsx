import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import './Profile.css';

const Profile = () => {
  const { user } = useContext(AuthContext);

  const joinDate = user?.createdAt 
    ? new Date(user.createdAt).toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    : 'Desconocida';

  const achievements = [
    {
      icon: '🎮',
      title: 'Primera Partida',
      description: 'Jugaste tu primera partida',
      unlocked: true
    },
    {
      icon: '👹',
      title: 'Cazador de Jefes',
      description: 'Derrota 5 jefes',
      unlocked: user?.bossesDefeated >= 5
    },
    {
      icon: '⚔️',
      title: 'Guerrero Implacable',
      description: 'Derrota 50 enemigos',
      unlocked: user?.enemiesDefeated >= 50
    },
    {
      icon: '🏆',
      title: 'Maestro de Mazmorras',
      description: 'Alcanza el piso 10',
      unlocked: user?.highestFloor >= 10
    },
    {
      icon: '💎',
      title: 'Élite',
      description: 'Obtén 10,000 puntos',
      unlocked: user?.totalScore >= 10000
    }
  ];

  useEffect(() => {
    // Recargar datos del perfil al montar
    const loadUserData = async () => {
      try {
        const response = await authAPI.getProfile();
        updateUserStats(response.data);
      } catch (error) {
        console.error('Error:', error);
      }
    };
    loadUserData();
  }, []);

  return (
    <div className="profile-page">
      <div className="profile-container">
        <div className="profile-header">
          <div className="profile-avatar">
            <span className="avatar-icon">👤</span>
          </div>
          <div className="profile-info">
            <h1>{user?.username}</h1>
            <p className="profile-email">{user?.email}</p>
            <p className="profile-date">Miembro desde: {joinDate}</p>
          </div>
        </div>

        <div className="profile-grid">
          {/* Statistics Card */}
          <div className="profile-card stats-card">
            <h2>📊 Estadísticas Detalladas</h2>
            <div className="stats-list">
              <div className="stat-row">
                <span className="stat-label">🏆 Puntuación Total</span>
                <span className="stat-value-large">{user?.totalScore?.toLocaleString() || 0}</span>
              </div>
              <div className="stat-row">
                <span className="stat-label">🏰 Piso Más Alto Alcanzado</span>
                <span className="stat-value-large">{user?.highestFloor || 1}</span>
              </div>
              <div className="stat-row">
                <span className="stat-label">⚔️ Enemigos Derrotados</span>
                <span className="stat-value-large">{user?.enemiesDefeated || 0}</span>
              </div>
              <div className="stat-row">
                <span className="stat-label">👹 Jefes Derrotados</span>
                <span className="stat-value-large">{user?.bossesDefeated || 0}</span>
              </div>
            </div>

            <div className="stat-progress">
              <h3>Progreso de Nivel</h3>
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${Math.min((user?.totalScore / 10000) * 100, 100)}%` }}
                ></div>
              </div>
              <p className="progress-text">
                {user?.totalScore || 0} / 10,000 XP
              </p>
            </div>
          </div>

          {/* Achievements Card */}
          <div className="profile-card achievements-card">
            <h2>🏅 Logros</h2>
            <div className="achievements-list">
              {achievements.map((achievement, index) => (
                <div 
                  key={index} 
                  className={`achievement-item ${achievement.unlocked ? 'unlocked' : 'locked'}`}
                >
                  <span className="achievement-icon">{achievement.icon}</span>
                  <div className="achievement-info">
                    <h3>{achievement.title}</h3>
                    <p>{achievement.description}</p>
                  </div>
                  {achievement.unlocked && (
                    <span className="achievement-badge">✓</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity Card */}
          <div className="profile-card activity-card">
            <h2>📈 Rendimiento</h2>
            <div className="performance-stats">
              <div className="perf-item">
                <div className="perf-circle" style={{ background: 'linear-gradient(135deg, #27ae60, #229954)' }}>
                  <span>{user?.bossesDefeated || 0}</span>
                </div>
                <p>Jefes Vencidos</p>
              </div>
              <div className="perf-item">
                <div className="perf-circle" style={{ background: 'linear-gradient(135deg, #3498db, #2980b9)' }}>
                  <span>{user?.highestFloor || 1}</span>
                </div>
                <p>Pisos Completados</p>
              </div>
              <div className="perf-item">
                <div className="perf-circle" style={{ background: 'linear-gradient(135deg, #e74c3c, #c0392b)' }}>
                  <span>{user?.enemiesDefeated || 0}</span>
                </div>
                <p>Enemigos Total</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;