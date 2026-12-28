require('dotenv').config();
const Fastify = require('fastify');
const cors = require('@fastify/cors');
const helmet = require('@fastify/helmet');
const mongoose = require('mongoose');
const { getJwtSecret } = require('./src/utils/jwtSecret');

async function buildServer() {
  const fastify = Fastify({
    logger: process.env.NODE_ENV !== 'test',
  });

  const corsOrigin = (process.env.CORS_ORIGIN || 'http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  await fastify.register(cors, { origin: corsOrigin });
  await fastify.register(helmet);
  fastify.decorateRequest('user', null);

  fastify.get('/api/health', async () => ({
    status: 'online',
    service: 'Imobiliária',
    timestamp: new Date().toISOString(),
  }));

  await fastify.register(require('./src/routes/auth'), { prefix: '/api/auth' });
  await fastify.register(require('./src/routes/properties'), { prefix: '/api/imoveis' });
  await fastify.register(require('./src/routes/clients'), { prefix: '/api/clientes' });
  await fastify.register(require('./src/routes/contracts'), { prefix: '/api/contratos' });
  await fastify.register(require('./src/routes/visits'), { prefix: '/api/visitas' });
  await fastify.register(require('./src/routes/estoque'), { prefix: '/api/estoque' });

  await fastify.register(require('./src/routes/financeiro'), { prefix: '/api/financeiro' });
  await fastify.register(require('./src/routes/relatorios'), { prefix: '/api/relatorios' });
  await fastify.register(require('./src/routes/usuarios'), { prefix: '/api/usuarios' });
  await fastify.register(require('./src/routes/vendas'), { prefix: '/api/vendas' });

  return fastify;
}

async function connectDb(uri = process.env.MONGO_URI || 'mongodb://localhost:27017/imobiliaria_db') {
  await mongoose.connect(uri);
}

async function init() {
  getJwtSecret();
  const fastify = await buildServer();
  await connectDb();
  const port = Number(process.env.PORT) || 5000;
  await fastify.listen({ port, host: process.env.HOST || '0.0.0.0' });
  console.log('Servidor rodando na porta ' + port);
  return fastify;
}

if (require.main === module) {
  init()
    .then((fastify) => {
      const shutdown = async () => {
        try {
          await fastify.close();
          await mongoose.disconnect();
          process.exit(0);
        } catch (error) {
          process.exit(1);
        }
      };
      process.on('SIGINT', shutdown);
      process.on('SIGTERM', shutdown);
    })
    .catch((error) => {
      console.error('Falha ao iniciar servidor:', error.message);
      process.exit(1);
    });
}

module.exports = { init, buildServer, connectDb };
