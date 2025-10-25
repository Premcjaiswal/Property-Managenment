const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  const jwtSecret = process.env.JWT_SECRET || 'dev_insecure_jwt_secret_change_me';
  return jwt.sign({ id }, jwtSecret, {
    expiresIn: '30d',
  });
};

module.exports = generateToken;