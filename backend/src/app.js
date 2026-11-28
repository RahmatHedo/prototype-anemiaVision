const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const { health } = require('./middlewares/health');
const { errorHandler, notFound } = require('./middlewares/errorHandler');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use('/api', health, routes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
