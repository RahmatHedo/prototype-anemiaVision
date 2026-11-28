const errorHandler = (err, req, res, next) => {
  console.error('[API ERROR]', err.message);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
};

const notFound = (req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` });
};

module.exports = { errorHandler, notFound };
