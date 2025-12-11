const express = require('express');
const router = express.Router();
const User = require('../models/User');
const GameProgress = require('../models/GameProgress');
const { protect } = require('../middleware/auth');

// @route   POST /api/game/save
// @desc    Guardar progreso del juego
// @access  Private
router.post('/save', protect, async (req, res) => {
  try {
    const { currentFloor, playerHealth, score, enemiesKilled } = req.body;

    let progress = await GameProgress.findOne({ user: req.user._id });

    if (progress) {
      // Actualizar progreso existente
      progress.currentFloor = currentFloor;
      progress.playerHealth = playerHealth;
      progress.score = score;
      progress.enemiesKilled = enemiesKilled;
      progress.lastPlayed = Date.now();
      await progress.save();
    } else {
      // Crear nuevo progreso
      progress = await GameProgress.create({
        user: req.user._id,
        currentFloor,
        playerHealth,
        score,
        enemiesKilled
      });
    }

    // Actualizar estadísticas del usuario
    const user = await User.findById(req.user._id);
    if (currentFloor > user.highestFloor) {
      user.highestFloor = currentFloor;
    }
    if (score > user.totalScore) {
      user.totalScore = score;
    }
    await user.save();

    res.json(progress);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/game/load
// @desc    Cargar progreso del juego
// @access  Private
router.get('/load', protect, async (req, res) => {
  try {
    const progress = await GameProgress.findOne({ user: req.user._id });
    
    if (!progress) {
      return res.status(404).json({ message: 'No hay progreso guardado' });
    }

    res.json(progress);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/game/complete-floor
// @desc    Marcar piso como completado
// @access  Private
router.post('/complete-floor', protect, async (req, res) => {
  try {
    const { floor, bossDefeated, enemiesKilled } = req.body;

    const user = await User.findById(req.user._id);
    
    if (bossDefeated) {
      user.bossesDefeated += 1;
    }
    
    user.enemiesDefeated += enemiesKilled;
    
    if (floor > user.highestFloor) {
      user.highestFloor = floor;
    }
    
    await user.save();

    res.json({ message: 'Piso completado', user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/game/leaderboard
// @desc    Obtener tabla de líderes
// @access  Public
router.get('/leaderboard', async (req, res) => {
  try {
    const topPlayers = await User.find()
      .select('username highestFloor totalScore bossesDefeated enemiesDefeated')
      .sort({ totalScore: -1, highestFloor: -1 })
      .limit(10);

    res.json(topPlayers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;