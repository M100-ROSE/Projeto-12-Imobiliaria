const visitController = require('../controllers/visitController');
const authMiddleware = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

module.exports = async function visitRoutes(fastify) {
  const canRead = { preHandler: [authMiddleware, requireRole('admin', 'gerente', 'funcionario')] };
  const canWrite = { preHandler: [authMiddleware, requireRole('admin', 'gerente', 'funcionario')] };
  const canDelete = { preHandler: [authMiddleware, requireRole('admin', 'gerente')] };
  fastify.get('/', canRead, visitController.getAll);
  fastify.get('/:id', canRead, visitController.getById);
  fastify.post('/', canWrite, visitController.create);
  fastify.put('/:id', canWrite, visitController.update);
  fastify.delete('/:id', canDelete, visitController.remove);
};
