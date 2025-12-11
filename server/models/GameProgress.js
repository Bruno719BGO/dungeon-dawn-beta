const mongoose = require('mongoose');

const gameProgressSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  currentFloor: {
    type: Number,
    default: 1
  },
  playerHealth: {
    type: Number,
    default: 5
  },
  score: {
    type: Number,
    default: 0
  },
  enemiesKilled: {
    type: Number,
    default: 0
  },
  completedFloors: {
    type: [Number],
    default: []
  },
  lastPlayed: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('GameProgress', gameProgressSchema);