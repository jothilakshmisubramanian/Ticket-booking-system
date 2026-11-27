const parsePositiveInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const serverConfig = Object.freeze({
  port: parsePositiveInt(process.env.PORT, 3000),
  tokenSecret: process.env.TOKEN_SECRET || 'default-dev-token-secret',
  tokenExpiryMinutes: parsePositiveInt(process.env.TOKEN_EXPIRY_MINUTES, 60),
  adminRegistrationKey: process.env.ADMIN_REGISTRATION_KEY || ''
});

module.exports = serverConfig;
