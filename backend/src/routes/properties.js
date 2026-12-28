const propertyController = require('../controllers/propertyController');
const authMiddleware = require('../middleware/auth');

module.exports = async function propertyRoutes(fastify) {
  const options = { preHandler: authMiddleware };
  fastify.get('/', options, propertyController.getAll);
  fastify.get('/:id', options, propertyController.getById);
  fastify.post('/', options, propertyController.create);
  fastify.put('/:id', options, propertyController.update);
  fastify.delete('/:id', options, propertyController.remove);
};
