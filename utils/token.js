const jwt = require('jsonwebtoken');
const { parseCookies } = require('./cookies');

function signToken(user) {
  return jwt.sign(
    { id: user._id.toString(), username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
}

function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}

// Looks in: Authorization: Bearer <token>  ->  then Cookie: token=<token>
function extractToken(req) {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) return auth.slice(7);
  return parseCookies(req.headers.cookie).token || null;
}

module.exports = { signToken, verifyToken, extractToken };
