const visitController = require('../controllers/visitController');
const authMiddleware = require('../middleware/auth');

module.exports = async function visitRoutes(fastify) {
  const options = { preHandler: authMiddleware };
  fastify.get('/', options, visitController.getAll);
  fastify.get('/:id', options, visitController.getById);
  fastify.post('/', options, visitController.create);
  fastify.put('/:id', options, visitController.update);
  fastify.delete('/:id', options, visitController.remove);
};
