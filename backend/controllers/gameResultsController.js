const { GameResults } = require('../models/');

// --- Helpers --------------------------------------------------------------

const pickGameResultsFields = (body = {}) => {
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

// --- Handlers -------------------------------------------------------------

// GET /api/users/:userId/gameResults - List all games' results
exports.listGameResults = async (req, res, next) => {
  try {
    const gameResults = await GameResults.find({userId: req.params.userId}).lean();
    res.status(200).json(gameResults);
  } catch (err) {
    next(err);
  }
};

// POST /api/users/:userId/gameResults - Store a game's results
exports.storeGameResults = async (req, res, next) => {
  try {

    const { userId } = req.params;
    const fields = pickGameResultsFields(req.body);

    let playersLen = fields.players.length
    for (let i = 0; i < playersLen; i++ )
    {
      if (!fields.players[i].name){
        return res.status(400).json({ error: 'all player names are required' });
      }
      if (!fields.players[i].team){
        return res.status(400).json({ error: 'all player teams are required' });
      }
      if (Number.isNaN(fields.players[i].attackClicks) || 
          Number.isNaN(fields.players[i].blockClicks) || 
          Number.isNaN(fields.players[i].healClicks) ) {
        return res.status(400).json({ error: 'all player click fields must be numbers' });
      }
    }

    let itemsLen = fields.items.length
    for (let i = 0; i < itemsLen; i++ )
    {
      if (!fields.items[i].name){
        return res.status(400).json({ error: 'all item names are required' });
      }
      if (!fields.items[i].team){
        return res.status(400).json({ error: 'all item teams are required' });
      }
    }

    if (!fields.winningTeam) {
      return res.status(400).json({ error: 'winning team is required' });
    }

    const newGameResults = {
          players: fields.players ?? [],
          items: fields.items ?? [],
          winningTeam: fields.winningTeam ?? ''
        }

    const gameResults = await GameResults.create({ ...newGameResults, userId });

    res.status(201).location(`/api/gameResults/${gameResults._id}`).json(GameResults);
  } catch (err) {
    next(err);
  }
};