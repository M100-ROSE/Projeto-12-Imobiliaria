const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

module.exports = async function authRoutes(fastify) {
  fastify.post('/register', authController.register);
  fastify.post('/login', authController.login);

  // Gerenciamento de papéis exclusivo de administradores.
  const adminOnly = { preHandler: [authMiddleware, requireRole('admin')] };
  fastify.get('/users', adminOnly, authController.listUsers);
  fastify.put('/users/:id/role', adminOnly, authController.updateUserRole);
};
