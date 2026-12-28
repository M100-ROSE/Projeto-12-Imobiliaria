const contractController = require('../controllers/contractController');
const authMiddleware = require('../middleware/auth');

module.exports = async function contractRoutes(fastify) {
  const options = { preHandler: authMiddleware };
  fastify.get('/', options, contractController.getAll);
  fastify.get('/:id', options, contractController.getById);
  fastify.post('/', options, contractController.create);
  fastify.put('/:id', options, contractController.update);
  fastify.delete('/:id', options, contractController.remove);
};
