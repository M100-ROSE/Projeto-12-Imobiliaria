const clientController = require('../controllers/clientController');
const authMiddleware = require('../middleware/auth');

module.exports = async function clientRoutes(fastify) {
  const options = { preHandler: authMiddleware };
  fastify.get('/', options, clientController.getAll);
  fastify.get('/:id', options, clientController.getById);
  fastify.post('/', options, clientController.create);
  fastify.put('/:id', options, clientController.update);
  fastify.delete('/:id', options, clientController.remove);
};
