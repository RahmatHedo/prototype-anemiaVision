const ping = (req, res) => {
  res.json({ ok: true, service: 'anemiavision-api', time: new Date().toISOString() });
};

module.exports = { ping };
