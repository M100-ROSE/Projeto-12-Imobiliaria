const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('../utils/jwtSecret');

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
    request.user = jwt.verify(token, secret);
  } catch (error) {
    return reply.code(401).send({ error: 'Token inválido ou expirado' });
  }
};
