const express = require('express');
const crypto = require('crypto');
const router = express.Router();

const users = [
  { username: 'admin', password: 'admin123' }
];
const validTokens = new Set();

function ok(res, data, message) {
  return res.json({
    success: true,
    message,
    data
  });
}

function fail(res, status, message, error) {
  return res.status(status).json({
    success: false,
    message,
    ...(error ? { error } : {})
  });
}

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const user = users.find((user) => user.username === username && user.password === password);
  if (!user) {
    return fail(res, 401, 'Username atau password salah');
  }

  const token = crypto.randomBytes(24).toString('hex');
  validTokens.add(token);

  return ok(res, { token, user: { username: user.username } }, 'Login berhasil');
});

router.post('/logout', (req, res) => {
  const authorization = req.headers.authorization || '';
  const token = authorization.split(' ')[1];
  if (token && validTokens.has(token)) {
    validTokens.delete(token);
  }
  return ok(res, null, 'Logout berhasil');
});

function authMiddleware(req, res, next) {
  const authorization = req.headers.authorization || '';
  const token = authorization.split(' ')[1];
  if (!token || !validTokens.has(token)) {
    return fail(res, 401, 'Unauthorized. Harus login terlebih dahulu.');
  }
  req.token = token;
  next();
}

module.exports = { router, authMiddleware };
