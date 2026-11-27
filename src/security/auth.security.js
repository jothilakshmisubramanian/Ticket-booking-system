const crypto = require('crypto');
const serverConfig = require('../config/server.config');
const userService = require('../services/user.service');
const { createHttpError } = require('../utils/error.utils');
const { sendSuccess } = require('../utils/response.utils');

const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, passwordHash };
};

const verifyPassword = (password, salt, expectedHash) => {
  const derivedBuffer = crypto.scryptSync(password, salt, 64);
  const expectedBuffer = Buffer.from(expectedHash, 'hex');
  if (derivedBuffer.length !== expectedBuffer.length) {
    return false;
  }
  return crypto.timingSafeEqual(derivedBuffer, expectedBuffer);
};

const encodeBase64Url = (data) => Buffer.from(JSON.stringify(data), 'utf8').toString('base64url');

const decodeBase64Url = (segment) => {
  const raw = Buffer.from(segment, 'base64url').toString('utf8');
  return JSON.parse(raw);
};

const signSegment = (input) => (
  crypto.createHmac('sha256', serverConfig.tokenSecret).update(input).digest('base64url')
);

const createToken = (user) => {
  const header = encodeBase64Url({ alg: 'HS256', typ: 'JWT' });
  const issuedAtSeconds = Math.floor(Date.now() / 1000);
  const expiresAtSeconds = issuedAtSeconds + (serverConfig.tokenExpiryMinutes * 60);

  const payload = encodeBase64Url({
    sub: user.id,
    email: user.email,
    role: user.role,
    iat: issuedAtSeconds,
    exp: expiresAtSeconds
  });

  const signingInput = `${header}.${payload}`;
  const signature = signSegment(signingInput);
  return `${signingInput}.${signature}`;
};

const verifyToken = (token) => {
  if (typeof token !== 'string' || !token.trim()) {
    throw createHttpError(401, 'Authentication token is required');
  }

  const parts = token.split('.');
  if (parts.length !== 3 || parts.some((part) => !part)) {
    throw createHttpError(401, 'Malformed authentication token');
  }

  const [headerSegment, payloadSegment, signatureSegment] = parts;
  const expectedSignature = signSegment(`${headerSegment}.${payloadSegment}`);

  const actualSigBuffer = Buffer.from(signatureSegment, 'utf8');
  const expectedSigBuffer = Buffer.from(expectedSignature, 'utf8');

  if (
    actualSigBuffer.length !== expectedSigBuffer.length ||
    !crypto.timingSafeEqual(actualSigBuffer, expectedSigBuffer)
  ) {
    throw createHttpError(401, 'Invalid authentication token signature');
  }

  let payload;
  try {
    payload = decodeBase64Url(payloadSegment);
  } catch (err) {
    throw createHttpError(401, 'Invalid authentication token payload');
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  if (!payload || typeof payload.exp !== 'number' || nowSeconds >= payload.exp) {
    throw createHttpError(401, 'Authentication token has expired');
  }

  return payload;
};

const isValidAdminKey = (providedKey) => {
  if (!serverConfig.adminRegistrationKey || typeof providedKey !== 'string') {
    return false;
  }
  const providedDigest = crypto.createHash('sha256').update(providedKey).digest();
  const expectedDigest = crypto.createHash('sha256').update(serverConfig.adminRegistrationKey).digest();
  return crypto.timingSafeEqual(providedDigest, expectedDigest);
};

const register = (req, res, next) => {
  try {
    const {
      name,
      email,
      phone,
      password,
      role = 'customer',
      adminKey
    } = req.body;

    if (role === 'admin' && !isValidAdminKey(adminKey)) {
      throw createHttpError(403, 'Valid admin registration key is required');
    }

    const { salt, passwordHash } = hashPassword(password);
    const user = userService.createUser({
      name,
      email,
      phone,
      passwordHash,
      salt,
      role
    });

    return sendSuccess(res, 201, 'User registered successfully', { user });
  } catch (err) {
    return next(err);
  }
};

const login = (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = userService.findUserByEmail(email);

    if (!user || !verifyPassword(password, user.salt, user.passwordHash)) {
      throw createHttpError(401, 'Invalid email or password');
    }

    const token = createToken(user);
    return sendSuccess(res, 200, 'Login successful', {
      token,
      user: userService.sanitizeUser(user)
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  hashPassword,
  verifyPassword,
  createToken,
  verifyToken,
  register,
  login
};
