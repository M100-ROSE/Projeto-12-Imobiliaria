const estoqueController = require('../controllers/estoqueController');
const authMiddleware = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

module.exports = async function estoqueRoutes(fastify) {
  const canRead = { preHandler: [authMiddleware, requireRole('admin', 'gerente', 'funcionario')] };
  const canWrite = { preHandler: [authMiddleware, requireRole('admin', 'gerente')] };
  const canDelete = { preHandler: [authMiddleware, requireRole('admin')] };
  fastify.get('/', canRead, estoqueController.getAll);
  fastify.get('/:id', canRead, estoqueController.getById);
  fastify.post('/', canWrite, estoqueController.create);
  fastify.put('/:id', canWrite, estoqueController.update);
  fastify.delete('/:id', canDelete, estoqueController.remove);
  fastify.put('/:id/stock', canWrite, estoqueController.updateStock);
};
