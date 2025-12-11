import React, { useState, useEffect, useContext } from 'react';
import { gameAPI } from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import './Leaderboard.css';

const Leaderboard = () => {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const loadLeaderboard = async () => {
    try {
      const response = await gameAPI.getLeaderboard();
      setPlayers(response.data);
    } catch (error) {
      console.error('Error loading leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (index) => {
    switch (index) {
      case 0: return '🥇';
      case 1: return '🥈';
      case 2: return '🥉';
      default: return `#${index + 1}`;
    }
  };

  return (
    <div className="leaderboard-page">
      <div className="leaderboard-container">
        <div className="leaderboard-header">
          <h1>🏆 Ranking Global</h1>
          <p>Los mejores guerreros de Dungeon Dawn</p>
        </div>

        {loading ? (
          <div className="loading">Cargando ranking...</div>
        ) : players.length === 0 ? (
          <div className="no-data">
            <p>Aún no hay jugadores en el ranking</p>
            <p>¡Sé el primero en aparecer aquí!</p>
          </div>
        ) : (
          <div className="leaderboard-table">
            <div className="table-header">
              <div className="col-rank">Posición</div>
              <div className="col-player">Jugador</div>
              <div className="col-score">Puntuación</div>
              <div className="col-floor">Piso Máx</div>
              <div className="col-bosses">Jefes</div>
              <div className="col-enemies">Enemigos</div>
            </div>

            {players.map((player, index) => (
              <div 
                key={player._id} 
                className={`table-row ${user?._id === player._id ? 'current-user' : ''} ${index < 3 ? 'top-three' : ''}`}
              >
                <div className="col-rank rank-badge">
                  <span className="rank-icon">{getRankIcon(index)}</span>
                </div>
                <div className="col-player">
                  <span className="player-name">
                    {player.username}
                    {user?._id === player._id && <span className="you-badge"> (Tú)</span>}
                  </span>
                </div>
                <div className="col-score score-value">
                  {player.totalScore.toLocaleString()}
                </div>
                <div className="col-floor">
                  🏰 {player.highestFloor}
                </div>
                <div className="col-bosses">
                  👹 {player.bossesDefeated}
                </div>
                <div className="col-enemies">
                  ⚔️ {player.enemiesDefeated}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Leaderboard;