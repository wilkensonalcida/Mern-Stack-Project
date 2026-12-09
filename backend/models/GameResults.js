const mongoose = require('mongoose');

const gameResultsSchema = new mongoose.Schema(
  {
    items: [{
      name: {
        type: String,
        required: [true, 'item name is required'],
        trim: true
      },
    team: {
        type: String,
        required: [true, 'item team is required'],
        trim: true
      }
    }],
    winningTeam: {
      type: String,
      required: [true, 'team is required'],
      trim: true
    },
    userId: {
      type: String,
      required: [true, 'userId is required'],
      trim: true
    }
  },
  {
    collection: 'gameResults',
    timestamps: true,
    versionKey: false
  }
);

module.exports = mongoose.model('GameResults', gameResultsSchema);
