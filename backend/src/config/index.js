const path = require('path');

require('dotenv').config({ path: path.resolve(__dirname, '..', '..', '..', '.env') });

const readEnv = (name, { allowEmpty = false } = {}) => {
  const value = process.env[name];
  if (value === undefined || (!allowEmpty && value === '')) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

const readPort = (name) => {
  const value = Number(readEnv(name));
  if (!Number.isInteger(value) || value <= 0 || value > 65535) {
    throw new Error(`Invalid port in ${name}`);
  }
  return value;
};

module.exports = {
  port: readPort('PORT'),
  db: {
    host: readEnv('DB_HOST'),
    port: readPort('DB_PORT'),
    user: readEnv('DB_USER'),
    password: readEnv('DB_PASS', { allowEmpty: true }),
    database: readEnv('DB_NAME'),
  },
  jwt: {
    secret: readEnv('JWT_SECRET'),
    expiresIn: readEnv('JWT_EXPIRES_IN'),
  },
};
