const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('../utils/jwtSecret');
const User = require('../models/userModel');

module.exports = async (request, reply) => {
  const authHeader = request.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return reply.code(401).send({ error: 'Token não fornecido' });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return reply.code(401).send({ error: 'Token não fornecido' });
  }

  let secret;
  try {
    secret = getJwtSecret();
  } catch (error) {
    return reply.code(500).send({ error: 'JWT_SECRET não configurado' });
  }

  try {
    const payload = jwt.verify(token, secret);
    const user = await User.findById(payload.id).select('_id name email role');
    if (!user) {
      return reply.code(401).send({ error: 'Token inválido ou expirado' });
    }
    request.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    };
  } catch (error) {
    return reply.code(401).send({ error: 'Token inválido ou expirado' });
  }
};
