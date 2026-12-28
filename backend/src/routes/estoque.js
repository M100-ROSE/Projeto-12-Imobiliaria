const estoqueController = require('../controllers/estoqueController');
const authMiddleware = require('../middleware/auth');

module.exports = async function estoqueRoutes(fastify) {
  const options = { preHandler: authMiddleware };
  fastify.get('/', options, estoqueController.getAll);
  fastify.get('/:id', options, estoqueController.getById);
  fastify.post('/', options, estoqueController.create);
  fastify.put('/:id', options, estoqueController.update);
  fastify.delete('/:id', options, estoqueController.remove);
  fastify.put('/:id/stock', options, estoqueController.updateStock);
};
