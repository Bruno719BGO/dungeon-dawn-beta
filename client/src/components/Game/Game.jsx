import React, { useEffect, useRef, useState, useContext } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { gameAPI } from '../../utils/api';
import './Game.css';

const Game = () => {
    // Estado para la vida del jugador
    const [playerHealth, setPlayerHealth] = useState(5);
  const canvasRef = useRef(null);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, updateUserStats } = useContext(AuthContext);
  
  const [gameState, setGameState] = useState({
    floor: 1,
    score: 0,
    paused: false,
    gameOver: false,
    bossDefeated: false,
    message: '',
    enemiesKilledThisFloor: 0
  });

  const gameRef = useRef({
    player: null,
    enemies: [],
    platforms: [],
    particles: [],
    keys: {},
    animationId: null
  });

  const gameStateRef = useRef(gameState);

  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

    // Sincroniza la vida del jugador con el estado de React
    useEffect(() => {
      if (gameRef.current.player) {
        setPlayerHealth(gameRef.current.player.health);
      }
    }, [gameRef.current.player?.health]);

  useEffect(() => {
  initGame();
    const cleanupControls = setupControls();
  
    return () => {
      if (gameRef.current.animationId) {
        cancelAnimationFrame(gameRef.current.animationId);
      }
      // Limpiar los event listeners
      if (cleanupControls) {
        cleanupControls();
      }
      // Limpiar las teclas
      gameRef.current.keys = {};
    };
  }, []);

  const initGame = async () => {
    const isNewGame = searchParams.get('new') === 'true';
    
    if (!isNewGame) {
      try {
        const response = await gameAPI.loadProgress();
        const progress = response.data;
        
        setGameState(prev => ({
          ...prev,
          floor: progress.currentFloor,
          score: progress.score
        }));
        
        initFloor(progress.currentFloor, progress.playerHealth);
      } catch (error) {
        console.log('No hay progreso guardado, iniciando nuevo juego');
        initFloor(1, 5);
      }
    } else {
      initFloor(1, 5);
    }
    gameLoop();
  };

    const setupControls = () => {
    const handleKeyDown = (e) => {
      if (e.key) {  // Verificar que e.key existe
        let k = e.key.toLowerCase();
        // Normalizar variantes de Enter
        if (k === 'numpadenter' || k === 'return') k = 'enter';
        gameRef.current.keys[k] = true;
        console.debug('keydown', e.key, '=>', k);
      }
    };

    const handleKeyUp = (e) => {
      if (e.key) {  // Verificar que e.key existe
        let k = e.key.toLowerCase();
        if (k === 'numpadenter' || k === 'return') k = 'enter';
        gameRef.current.keys[k] = false;
        console.debug('keyup', e.key, '=>', k);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // Cleanup function
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  };

  const initFloor = (floor, playerHealth = 5) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Initialize player
    gameRef.current.player = {
      x: 100,
      y: 400,
      width: 30,
      height: 40,
      vx: 0,
      vy: 0,
      speed: 5,
      jumpPower: 12,
      health: playerHealth,
      maxHealth: 5,
      onGround: false,
      facing: 1,
      attacking: false,
      attackCooldown: 0,
      invulnerable: 0,
      attackRange: 100
    };

    // Initialize platforms and enemies based on floor
    gameRef.current.platforms = [];
    gameRef.current.enemies = [];
    gameRef.current.particles = [];

    // Ground
    gameRef.current.platforms.push({ x: 0, y: 550, width: 800, height: 50 });

    // Floor-specific layout
    if (floor === 1) {
      gameRef.current.platforms.push(
        { x: 200, y: 450, width: 150, height: 20 },
        { x: 450, y: 350, width: 150, height: 20 },
        { x: 150, y: 250, width: 200, height: 20 },
        { x: 500, y: 200, width: 150, height: 20 }
      );
      
      gameRef.current.enemies.push(
        createEnemy(250, 400, false),
        createEnemy(500, 300, false),
        createEnemy(600, 150, true) // Boss
      );
    } else if (floor === 2) {
      gameRef.current.platforms.push(
        { x: 100, y: 450, width: 120, height: 20 },
        { x: 300, y: 380, width: 120, height: 20 },
        { x: 500, y: 310, width: 120, height: 20 },
        { x: 650, y: 240, width: 120, height: 20 },
        { x: 200, y: 170, width: 150, height: 20 }
      );
      
      gameRef.current.enemies.push(
        createEnemy(150, 400, false),
        createEnemy(350, 330, false),
        createEnemy(550, 260, false),
        createEnemy(250, 120, true) // Boss
      );
    } else if (floor === 3) {
      gameRef.current.platforms.push(
        { x: 50, y: 480, width: 100, height: 20 },
        { x: 200, y: 420, width: 100, height: 20 },
        { x: 350, y: 360, width: 100, height: 20 },
        { x: 500, y: 300, width: 100, height: 20 },
        { x: 650, y: 240, width: 100, height: 20 },
        { x: 400, y: 180, width: 150, height: 20 }
      );
      
      gameRef.current.enemies.push(
        createEnemy(100, 430, false),
        createEnemy(250, 370, false),
        createEnemy(400, 310, false),
        createEnemy(700, 190, false),
        createEnemy(450, 130, true) // Boss
      );
    } else {
      // Pisos adicionales (puedes expandir)
      gameRef.current.platforms.push(
        { x: 50, y: 480, width: 100, height: 20 },
        { x: 200, y: 420, width: 100, height: 20 },
        { x: 350, y: 360, width: 100, height: 20 },
        { x: 500, y: 300, width: 100, height: 20 },
        { x: 650, y: 240, width: 100, height: 20 },
        { x: 400, y: 180, width: 150, height: 20 }
      );
      
      gameRef.current.enemies.push(
        createEnemy(100, 430, false),
        createEnemy(250, 370, false),
        createEnemy(400, 310, false),
        createEnemy(550, 250, false),
        createEnemy(700, 190, false),
        createEnemy(450, 130, true) // Boss
      );
    }
  };

  const createEnemy = (x, y, isBoss) => {
    return {
      x,
      y,
      width: isBoss ? 60 : 30,
      height: isBoss ? 60 : 30,
      vx: isBoss ? 2 : 1.5,
      vy: 0,
      health: isBoss ? 10 : 3,
      maxHealth: isBoss ? 10 : 3,
      onGround: false,
      isBoss,
      patrolLeft: x - 100,
      patrolRight: x + 100,
      hitFlash: 0
    };
  };

  const updatePlayer = () => {
    const player = gameRef.current.player;
    const keys = gameRef.current.keys;
    const platforms = gameRef.current.platforms;
    const enemies = gameRef.current.enemies;

    // Movement
    player.vx = 0;
    if (keys['arrowleft'] || keys['a']) {
      player.vx = -player.speed;
      player.facing = -1;
    }
    if (keys['arrowright'] || keys['d']) {
      player.vx = player.speed;
      player.facing = 1;
    }

    // Jump
    if ((keys[' '] || keys['arrowup'] || keys['w']) && player.onGround) {
      player.vy = -player.jumpPower;
      player.onGround = false;
    }

    // Attack
    if (keys['x'] && player.attackCooldown === 0) {
    player.attacking = true;
    player.attackCooldown = 30;
  
    // Check hits
    for (let i = enemies.length - 1; i >= 0; i--) {
      const enemy = enemies[i];
      const dist = Math.abs(enemy.x - player.x);
      const vertDist = Math.abs(enemy.y - player.y);
    
      if (dist < player.attackRange && vertDist < 60) {
        enemy.health -= 1;
        enemy.hitFlash = 10;
        createParticles(enemy.x + enemy.width/2, enemy.y + enemy.height/2, 10);
      
        if (enemy.health <= 0) {
          if (enemy.isBoss) {
            setGameState(prev => ({ 
              ...prev, 
              bossDefeated: true, 
              paused: true,
              message: '¡JEFE DERROTADO!\nPresiona ENTER para avanzar'
            }));
            // Actualizar inmediatamente el ref usado por el bucle del juego
            gameStateRef.current.bossDefeated = true;
            gameStateRef.current.paused = true;
            gameStateRef.current.message = '¡JEFE DERROTADO!\nPresiona ENTER para avanzar';
          } else {
            // Incrementar contador de enemigos derrotados
            setGameState(prev => ({
              ...prev,
              enemiesKilledThisFloor: prev.enemiesKilledThisFloor + 1
            }));
          }
          enemies.splice(i, 1);
          setGameState(prev => ({ 
            ...prev, 
            score: prev.score + (enemy.isBoss ? 500 : 100) 
          }));
        }
      }
    }
  }

    // Gravity
    if (!player.onGround) {
      player.vy += 0.5;
    }

    // Update position
    player.x += player.vx;
    player.y += player.vy;

    // Platform collision
    player.onGround = false;
    platforms.forEach(platform => {
      if (player.vy >= 0 &&
          player.x + player.width > platform.x &&
          player.x < platform.x + platform.width &&
          player.y + player.height >= platform.y &&
          player.y + player.height <= platform.y + 20) {
        player.y = platform.y - player.height;
        player.vy = 0;
        player.onGround = true;
      }
    });

    // Boundaries
    if (player.x < 0) player.x = 0;
    if (player.x + player.width > 800) player.x = 800 - player.width;
    
    // Death by falling
    if (player.y > 600 && player.health > 0) {
      player.health = 0;
      setGameState(prev => ({ 
        ...prev, 
        gameOver: true, 
        paused: true,
        message: 'GAME OVER\nPresiona R para reiniciar'
      }));
      // actualizar ref inmediatamente
      gameStateRef.current.gameOver = true;
      gameStateRef.current.paused = true;
      gameStateRef.current.message = 'GAME OVER\nPresiona R para reiniciar';
    }

    // Cooldowns
    if (player.attackCooldown > 0) player.attackCooldown--;
    if (player.attacking && player.attackCooldown < 20) player.attacking = false;
    if (player.invulnerable > 0) player.invulnerable--;

    // Enemy collision
    if (player.invulnerable === 0) {
      enemies.forEach(enemy => {
        if (player.x + player.width > enemy.x &&
            player.x < enemy.x + enemy.width &&
            player.y + player.height > enemy.y &&
            player.y < enemy.y + enemy.height) {
          player.health--;
          setPlayerHealth(player.health); // Actualiza el estado de vida
          player.invulnerable = 60;
          createParticles(player.x + player.width/2, player.y + player.height/2, 8);
          
          if (player.health <= 0 && !gameStateRef.current.gameOver) {
            setGameState(prev => ({ 
              ...prev, 
              gameOver: true, 
              paused: true,
              message: 'GAME OVER\nPresiona R para reiniciar'
            }));
            // actualizar ref inmediatamente
            gameStateRef.current.gameOver = true;
            gameStateRef.current.paused = true;
            gameStateRef.current.message = 'GAME OVER\nPresiona R para reiniciar';
          }
        }
      });
    }
  };

  const updateEnemies = () => {
    const enemies = gameRef.current.enemies;
    const platforms = gameRef.current.platforms;
    const player = gameRef.current.player;

    enemies.forEach(enemy => {
      // Gravity
      if (!enemy.onGround) {
        enemy.vy += 0.5;
      }
      enemy.y += enemy.vy;
      enemy.onGround = false;

      // Platform collision
      platforms.forEach(platform => {
        if (enemy.vy >= 0 &&
            enemy.x + enemy.width > platform.x &&
            enemy.x < platform.x + platform.width &&
            enemy.y + enemy.height >= platform.y &&
            enemy.y + enemy.height <= platform.y + 20) {
          enemy.y = platform.y - enemy.height;
          enemy.vy = 0;
          enemy.onGround = true;
        }
      });

      // Movement
      enemy.x += enemy.vx;
      if (enemy.x <= enemy.patrolLeft || enemy.x >= enemy.patrolRight) {
        enemy.vx *= -1;
      }

      // Boss chase
      if (enemy.isBoss && enemy.onGround) {
        const distToPlayer = Math.abs(enemy.x - player.x);
        if (distToPlayer < 300) {
          enemy.vx = enemy.x < player.x ? 2 : -2;
        }
      }

      if (enemy.hitFlash > 0) enemy.hitFlash--;
    });
  };

  const createParticles = (x, y, count) => {
    for (let i = 0; i < count; i++) {
      gameRef.current.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8,
        life: 30,
        size: Math.random() * 4 + 2
      });
    }
  };

  const updateParticles = () => {
    gameRef.current.particles = gameRef.current.particles.filter(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.3;
      p.life--;
      return p.life > 0;
    });
  };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    
    // Clear
    ctx.fillStyle = '#0f0f1e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw platforms
    gameRef.current.platforms.forEach(platform => {
      ctx.fillStyle = '#2c3e50';
      ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
      ctx.strokeStyle = '#34495e';
      ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
    });

    // Draw enemies
    gameRef.current.enemies.forEach(enemy => {
      const color = enemy.hitFlash > 0 ? '#fff' : (enemy.isBoss ? '#e74c3c' : '#e67e22');
      ctx.fillStyle = color;
      ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
      
      // Eyes
      ctx.fillStyle = '#000';
      ctx.fillRect(enemy.x + enemy.width * 0.25, enemy.y + enemy.height * 0.3, 5, 5);
      ctx.fillRect(enemy.x + enemy.width * 0.65, enemy.y + enemy.height * 0.3, 5, 5);

      // Boss health bar
      if (enemy.isBoss) {
        const barWidth = 100;
        const barHeight = 8;
        const barX = enemy.x + enemy.width / 2 - barWidth / 2;
        const barY = enemy.y - 20;
        
        ctx.fillStyle = '#333';
        ctx.fillRect(barX, barY, barWidth, barHeight);
        
        ctx.fillStyle = '#e74c3c';
        ctx.fillRect(barX, barY, (enemy.health / enemy.maxHealth) * barWidth, barHeight);
        
        ctx.strokeStyle = '#fff';
        ctx.strokeRect(barX, barY, barWidth, barHeight);
      }
    });

    // Draw particles
    gameRef.current.particles.forEach(p => {
      ctx.fillStyle = '#ff6b6b';
      ctx.globalAlpha = p.life / 30;
      ctx.fillRect(p.x, p.y, p.size, p.size);
      ctx.globalAlpha = 1;
    });

    // Draw player
    const player = gameRef.current.player;
    if (player.invulnerable > 0 && Math.floor(player.invulnerable / 5) % 2 === 0) {
      ctx.globalAlpha = 0.5;
    }

    ctx.fillStyle = '#3498db';
    ctx.fillRect(player.x, player.y, player.width, player.height);

    // Cape
    ctx.fillStyle = '#2980b9';
    ctx.fillRect(player.x + player.width * 0.6, player.y + 5, 8, 20);

    // Eyes
    ctx.fillStyle = '#fff';
    if (player.facing === 1) {
      ctx.fillRect(player.x + player.width * 0.6, player.y + 10, 6, 6);
    } else {
      ctx.fillRect(player.x + player.width * 0.2, player.y + 10, 6, 6);
    }

    // Attack effect
    if (player.attacking) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      const attackX = player.facing === 1 ? player.x + player.width : player.x - player.attackRange + 10;
      ctx.fillRect(attackX, player.y, player.attackRange - 10, player.height);
    }

    ctx.globalAlpha = 1;
  };

  const gameLoop = () => {
    if (!gameStateRef.current.paused) {
      updatePlayer();
      updateEnemies();
      updateParticles();
    
      // Auto-save every ~5 seconds
      if (Math.random() < 0.01) {
        saveProgress();
      }
    }

    draw();

    // Handle advance floor
    // Debug: detectar ENTER y permitir un fallback si el ref/state están desincronizados
    if (gameRef.current.keys['enter']) {
      console.debug('ENTER detected - ref.bossDefeated:', gameStateRef.current.bossDefeated, 'state.bossDefeated:', gameState.bossDefeated, 'gameOver(ref):', gameStateRef.current.gameOver);
    }

    const canAdvance = (gameStateRef.current.bossDefeated || gameState.bossDefeated) && !gameStateRef.current.gameOver;

    if (gameRef.current.keys['enter'] && canAdvance) {
      console.log('Avanzando de piso desde gameLoop. Piso actual (ref):', gameStateRef.current.floor, ' (state):', gameState.floor);
      try {
        nextFloor();
      } catch (err) {
        console.error('Error al llamar nextFloor():', err);
      }
      gameRef.current.keys['enter'] = false;
    }

    // Handle restart - CORREGIDO
    if (gameRef.current.keys['r'] && gameStateRef.current.gameOver) {
      restartGame();
      gameRef.current.keys['r'] = false;
    }

    gameRef.current.animationId = requestAnimationFrame(gameLoop);
  };

  const saveProgress = async () => {
    try {
      await gameAPI.saveProgress({
        currentFloor: gameState.floor,
        playerHealth: gameRef.current.player.health,
        score: gameState.score,
        enemiesKilled: 0 // Puedes agregar un contador si quieres
      });
      console.log('Progreso guardado correctamente');
    } catch (error) {
      console.error('Error saving progress:', error);
    }
  };

  const nextFloor = async () => {
    try {
      // Usar el contador real de enemigos derrotados
      const response = await gameAPI.completeFloor({
        floor: gameState.floor,
        bossDefeated: true,
        enemiesKilled: gameState.enemiesKilledThisFloor
      });

      // Actualizar el contexto de usuario
      if (response.data && response.data.user) {
        updateUserStats({
          highestFloor: response.data.user.highestFloor,
          totalScore: response.data.user.totalScore,
          bossesDefeated: response.data.user.bossesDefeated,
          enemiesDefeated: response.data.user.enemiesDefeated
        });
      }

      const newFloor = gameState.floor + 1;
    
      if (newFloor > 3) {
        setGameState(prev => ({ 
          ...prev, 
          message: '¡JUEGO COMPLETADO!\nRedirigiendo al dashboard...'
        }));
      
        await saveProgress();
      
        setTimeout(() => {
          navigate('/dashboard');
          window.location.reload();
        }, 3000);
      } else {
        setGameState(prev => ({
          ...prev,
          floor: newFloor,
          bossDefeated: false,
          paused: false,
          message: '',
          enemiesKilledThisFloor: 0 // Resetear contador
        }));
        initFloor(newFloor, gameRef.current.player.health);
      }
    } catch (error) {
      console.error('Error completing floor:', error);
    }
  };

  const restartGame = () => {
    // Resetear el estado del juego
    setGameState({
      floor: 1,
      score: 0,
      paused: false,
      gameOver: false,
      bossDefeated: false,
      message: ''
    });
  
    // Reinicializar el juego
    initFloor(1, 5);
  
    // Limpiar las teclas
    gameRef.current.keys = {};
  };

  return (
    <div className="game-page">
      <div className="game-container">
        <canvas
          ref={canvasRef}
          width={800}
          height={600}
          className="game-canvas"
        />
        
        <div className="game-ui">
          <div className="ui-left">
            <div>Piso: {gameState.floor}</div>
            <div>Puntos: {gameState.score}</div>
          </div>
          <div className="ui-right">
            <div className="health-bar">
              {Array.from({ length: gameRef.current.player?.maxHealth || 5 }).map((_, i) => (
                <div
                  key={i}
                  className={`heart ${i < playerHealth ? '' : 'empty'}`}
                />
              ))}
            </div>
          </div>
        </div>

        {gameState.message && (
          <div className="game-message">
            {gameState.message}
          </div>
        )}

        {/* Debug overlay - muestra estado de tecla ENTER y flags importantes */}
        <div className="debug-overlay" style={{
          position: 'absolute',
          left: 10,
          top: 10,
          padding: '6px 8px',
          background: 'rgba(0,0,0,0.6)',
          color: '#0ff',
          fontSize: 12,
          borderRadius: 4,
          pointerEvents: 'none'
        }}>
          <div>ENTER: {gameRef.current.keys['enter'] ? 'Pulsado' : 'Libre'}</div>
          <div>bossDefeated: {gameStateRef.current.bossDefeated ? 'Sí' : 'No'}</div>
          <div>gameOver: {gameStateRef.current.gameOver ? 'Sí' : 'No'}</div>
          <div>Piso: {gameStateRef.current.floor}</div>
        </div>

        <div className="game-controls">
          Controles: A D Mover | ESPACIO Saltar | X Atacar
        </div>
      </div>
    </div>
  );
};

export default Game;