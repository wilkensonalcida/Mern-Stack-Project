const mongoose = require('mongoose');

const playerSchema = new mongoose.Schema(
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
    }
  }
);

module.exports = mongoose.model('Player', parentlayerSchema);
