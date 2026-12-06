const { GameResults } = require('../models/');
const { Players } = require('../models/');
const mongoose = require('mongoose');

// --- Helpers --------------------------------------------------------------

const pickGameResultsFields = (body = {}) => {
  const fields = {};

  if (body.items !== undefined)
  {
    let itemsLen = body.items.length;
    fields.items = []
    for (let i = 0; i < itemsLen; i++ ) {
      fields.items[i] = {};
      if (body.items[i].name !== undefined) fields.items[i].name = String(body.items[i].name).trim();
      if (body.items[i].team !== undefined) fields.items[i].team = String(body.items[i].team).trim();
    }
  }
  if (body.winningTeam !== undefined) fields.winningTeam = String(body.winningTeam).trim();
  return fields;
};

const pickPlayersFields = (body = {}) => {
  const fields = {};

  if (body.players !== undefined)
  {
    let playersLen = body.players.length;
    fields.players = [];
    for (let i = 0; i < playersLen; i++ ) {
      fields.players[i] = {};
      if (body.players[i].name !== undefined) fields.players[i].name = String(body.players[i].name).trim();
      if (body.players[i].team !== undefined) fields.players[i].team = String(body.players[i].team).trim();
      if (body.players[i].attackClicks !== undefined) fields.players[i].attackClicks = Number(body.players[i].attackClicks);
      if (body.players[i].blockClicks !== undefined) fields.players[i].blockClicks = Number(body.players[i].blockClicks);
      if (body.players[i].healClicks !== undefined) fields.players[i].healClicks = Number(body.players[i].healClicks);
    }
  }
  return fields;

}

const loadOwnedGameResult = async (req, res) => {
  const gameResult = await GameResults.findById(req.params.id);

  if (!gameResult) {
    res.status(404).json({ error: 'Game result not found' });
    return null;
  }
  if (gameResult.userId !== req.userId) {
    res.status(403).json({ error: 'You can only access your own game results!' });
    return null;
  }
  return gameResult;
};

const loadOwnedPlayer = async (req, res) => {
  const player = await Players.findById(req.params.id);

  if (!player) {
    res.status(404).json({ error: 'Player not found' });
    return null;
  }
  if (player.userId !== req.userId) {
    res.status(403).json({ error: 'You can only access your own game results!' });
    return null;
  }
  return player;
};

// --- Handlers -------------------------------------------------------------

// GET /api/users/:userId/gameResults - List all games' results
exports.listGameResults = async (req, res, next) => {
  try {
    const gameResults = await GameResults.find({userId: req.params.userId}).lean();
    const gameResultsLen = gameResults.length
    var gameResultsPlusPlayers = []

    for ( var i = 0; i < gameResultsLen; i++ )
    {
      const players = { players: await Players.find({gameId: gameResults[i]._id, userId: req.params.userId}).lean() };
      gameResultsPlusPlayers[i] = Object.assign( players, gameResults[i] );
    }

    res.status(200).json(gameResultsPlusPlayers);
  } catch (err) {
    next(err);
  }
};

// POST /api/users/:userId/gameResults - Store a game's results
exports.storeGameResults = async (req, res, next) => {
  try {

    const { userId } = req.params;
    const gameResultsFields = pickGameResultsFields(req.body);
    const playerFields = pickPlayersFields(req.body);


    // check all fields are there
    let playersLen = playerFields.players.length
    for (let i = 0; i < playersLen; i++ )
    {
      if (!playerFields.players[i].name){
        return res.status(400).json({ error: 'all player names are required' });
      }
      if (!playerFields.players[i].team){
        return res.status(400).json({ error: 'all player teams are required' });
      }
      if (Number.isNaN(playerFields.players[i].attackClicks) || 
          Number.isNaN(playerFields.players[i].blockClicks) || 
          Number.isNaN(playerFields.players[i].healClicks) ) {
        return res.status(400).json({ error: 'all player click fields must be numbers' });
      }
    }

    let itemsLen = gameResultsFields.items.length
    for (let i = 0; i < itemsLen; i++ )
    {
      if (!gameResultsFields.items[i].name){
        return res.status(400).json({ error: 'all item names are required' });
      }
      if (!gameResultsFields.items[i].team){
        return res.status(400).json({ error: 'all item teams are required' });
      }
    }

    if (!gameResultsFields.winningTeam) {
      return res.status(400).json({ error: 'winning team is required' });
    }

    // make new game result
    const newGameResults = {
      items: gameResultsFields.items ?? [],
      winningTeam: gameResultsFields.winningTeam ?? ''
    }

    const gameResults = await GameResults.create({ ...newGameResults, userId });

    // make new players
    const gameId = gameResults._id;

    for (let i = 0; i < playersLen; i++ )
    {
      var newPlayer = {
        name: playerFields.players[i].name ?? '',
        team: playerFields.players[i].team ?? '',
        attackClicks: playerFields.players[i].attackClicks ?? 0,
        blockClicks: playerFields.players[i].blockClicks ?? 0,
        healClicks: playerFields.players[i].healClicks ?? 0
      }
      await Players.create({ ...newPlayer, gameId, userId });
    }

    res.status(201).location(`/api/gameResults/${gameResults._id}`).json(GameResults);
  } catch (err) {
    next(err);
  }
};

// GET /api/gameResults/:id
exports.getGameResult = async (req, res, next) => {
  try {
    const gameResult = await loadOwnedGameResult(req, res);
    if (!gameResult) return;

    res.status(200).json(gameResult);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/gameResults/player/:id
exports.updatePlayerName = async (req, res, next) => {
  try {
    if (req.body.name !== undefined) var playerName = String(req.body.name).trim();
    else return res.status(400).json({ error: 'new player name is required' });

    const player = await loadOwnedPlayer(req, res);
    if (!player) return;

    player.name = playerName

    await player.save();

    res.status(200).json(player);
    // return res.status(404)
  } catch (err) {
    next(err);
  }
};

// DELETE /api/gameResults/:id
exports.deleteGameResult = async (req, res, next) => {
  try {
    const gameResult = await loadOwnedGameResult(req, res);
    if (!gameResult) return;

    const players = await Players.find( {gameId: gameResult._id} )

    const playersLen = players.length
    for ( var i = 0; i < playersLen; i++ ){
      await players[i].deleteOne();
    } 

    await gameResult.deleteOne();
    res.status(204).end();
  } catch (err) {
    next(err);
  }
};
