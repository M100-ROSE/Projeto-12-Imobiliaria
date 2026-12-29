const ROLES = ['admin', 'gerente', 'funcionario', 'cliente'];

function requireRole(...allowed) {
  return async (request, reply) => {
    if (!request.user) {
      return reply.code(401).send({ error: 'Token não fornecido' });
    }
    if (!allowed.includes(request.user.role)) {
      return reply.code(403).send({ error: 'Acesso negado' });
    }
  };
}

module.exports = { requireRole, ROLES };
