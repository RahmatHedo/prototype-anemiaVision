const pool = require('../db/pool');

const health = async (req, res, next) => {
  try {
    await pool.query('SELECT 1');
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { health };
