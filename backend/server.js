const fastify = require('fastify')({ logger: true });
const cors = require('@fastify/cors');
const helmet = require('@fastify/helmet');
const mongoose = require('mongoose');
const PORT = process.env.PORT || 5000;
fastify.register(cors);
fastify.register(helmet);
fastify.get('/api/health', async (req, reply) => {
  return { status: 'online', service: 'Imobiliária', timestamp: new Date().toISOString() };
});
fastify.register(require('./src/routes/imoveis'), { prefix: '/api/imoveis' });
const start = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/imobiliaria_db');
    await fastify.listen({ port: PORT, host: '0.0.0.0' });
    console.log('Servidor rodando na porta ' + PORT);
  } catch (err) { fastify.log.error(err); process.exit(1); }
};
start();
module.exports = fastify;