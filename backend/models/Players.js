const mongoose = require('mongoose');

const playersSchema = new mongoose.Schema(
  {  //Moved over so access is easier
    name: {
      type: String,
      required: [true, 'player name is required'],
      trim: true
    },
    team: {
      type: String,
      required: [true, 'player team is required'],
      trim: true
    },
    attackClicks: {
      type: Number,
      default: 0,
    },
    blockClicks: {
      type: Number,
      default: 0,
    },
    healClicks: {
      type: Number,
      default: 0,
    },
    gameId: {
      type: String,
      required: [true, 'gameId is required'],
      trim: true
    },
    userId: {
      type: String,
      required: [true, 'userId is required'],
      trim: true
    }
  },
  {
    collection: 'players',
    timestamps: false,
    versionKey: false
  }
);

module.exports = mongoose.model('Players', playersSchema);
