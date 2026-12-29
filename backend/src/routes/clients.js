const clientController = require('../controllers/clientController');
const authMiddleware = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

module.exports = async function clientRoutes(fastify) {
  const canRead = { preHandler: [authMiddleware, requireRole('admin', 'gerente', 'funcionario')] };
  const canWrite = { preHandler: [authMiddleware, requireRole('admin', 'gerente', 'funcionario')] };
  const canDelete = { preHandler: [authMiddleware, requireRole('admin', 'gerente')] };
  fastify.get('/', canRead, clientController.getAll);
  fastify.get('/:id', canRead, clientController.getById);
  fastify.post('/', canWrite, clientController.create);
  fastify.put('/:id', canWrite, clientController.update);
  fastify.delete('/:id', canDelete, clientController.remove);
};
