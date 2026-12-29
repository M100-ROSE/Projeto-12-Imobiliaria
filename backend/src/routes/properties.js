const propertyController = require('../controllers/propertyController');
const authMiddleware = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

module.exports = async function propertyRoutes(fastify) {
  const canRead = { preHandler: [authMiddleware, requireRole('admin', 'gerente', 'funcionario', 'cliente')] };
  const canWrite = { preHandler: [authMiddleware, requireRole('admin', 'gerente', 'funcionario')] };
  const canDelete = { preHandler: [authMiddleware, requireRole('admin', 'gerente')] };
  fastify.get('/', canRead, propertyController.getAll);
  fastify.get('/:id', canRead, propertyController.getById);
  fastify.post('/', canWrite, propertyController.create);
  fastify.put('/:id', canWrite, propertyController.update);
  fastify.delete('/:id', canDelete, propertyController.remove);
};
