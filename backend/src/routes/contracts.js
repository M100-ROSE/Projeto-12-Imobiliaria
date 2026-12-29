const contractController = require('../controllers/contractController');
const authMiddleware = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

module.exports = async function contractRoutes(fastify) {
  const canRead = { preHandler: [authMiddleware, requireRole('admin', 'gerente', 'funcionario')] };
  const canWrite = { preHandler: [authMiddleware, requireRole('admin', 'gerente')] };
  const canDelete = { preHandler: [authMiddleware, requireRole('admin')] };
  fastify.get('/', canRead, contractController.getAll);
  fastify.get('/:id', canRead, contractController.getById);
  fastify.post('/', canWrite, contractController.create);
  fastify.put('/:id', canWrite, contractController.update);
  fastify.delete('/:id', canDelete, contractController.remove);
};
