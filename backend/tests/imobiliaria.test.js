const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const Client = require('../src/models/clientModel');

jest.setTimeout(120000);
const packageJson = require('../package.json');

const src = path.join(__dirname, '..', 'src');

describe('Imobiliária - estrutura do domínio', () => {
  it('deve conter models, controllers e rotas do domínio', () => {
    [
      'models/clientModel.js',
      'models/propertyModel.js',
      'models/contractModel.js',
      'models/visitModel.js',
      'controllers/clientController.js',
      'controllers/propertyController.js',
      'controllers/contractController.js',
      'controllers/visitController.js',
      'routes/clients.js',
      'routes/properties.js',
      'routes/contracts.js',
      'routes/visits.js',
    ].forEach((f) => expect(fs.existsSync(path.join(src, f))).toBe(true));
  });

  it('deve rejeitar cliente sem nome ou telefone', () => {
    const error = new Client({}).validateSync();
    expect(error.errors.name).toBeDefined();
    expect(error.errors.phone).toBeDefined();
  });

  it('deve aceitar cliente válido', () => {
    const error = new Client({ name: 'Maria', phone: '11988887777', email: 'maria@teste.com' }).validateSync();
    expect(error).toBeUndefined();
  });

  it('controllers devem exportar funções CRUD', () => {
    const c = require('../src/controllers/clientController');
    ['getAll', 'getById', 'create', 'update', 'remove'].forEach((fn) =>
      expect(typeof c[fn]).toBe('function')
    );
  });

  it('rotas devem ser plugins Fastify e não depender mais do Express', () => {
    expect(packageJson.dependencies).not.toHaveProperty('express');
    ['auth', 'clients', 'properties', 'contracts', 'visits', 'estoque'].forEach((r) => {
      const plugin = require(`../src/routes/${r}`);
      expect(typeof plugin).toBe('function');
      expect(plugin.toString()).not.toMatch(/express/);
    });
  });

  it('deve registrar as rotas de domínio no servidor Fastify', async () => {
    const { buildServer } = require('../server');
    const app = await buildServer();
    await app.ready();
    [
      ['GET', '/api/health'],
      ['POST', '/api/auth/register'],
      ['POST', '/api/auth/login'],
      ['GET', '/api/imoveis'],
      ['POST', '/api/imoveis'],
      ['PUT', '/api/imoveis/:id'],
      ['GET', '/api/clientes'],
      ['GET', '/api/contratos'],
      ['GET', '/api/visitas'],
      ['GET', '/api/estoque'],
      ['PUT', '/api/estoque/:id/stock'],
    ].forEach(({ 0: method, 1: url }) => {
      expect(app.hasRoute({ method, url })).toBe(true);
    });
    await app.close();
  });
});

describe('Imobiliária - API com MongoDB', () => {
  const mongoose = require('mongoose');
  const { buildServer, connectDb } = require('../server');
  const { createAdmin } = require('../scripts/create-admin');
  const { startMongo } = require('./helpers/mongo');

  let mongo;
  let app;
  let token;
  let userId;

  const request = async (method, url, { payload, authToken = token } = {}) => {
    const headers = {};
    if (authToken) headers.authorization = `Bearer ${authToken}`;
    if (payload !== undefined) headers['content-type'] = 'application/json';
    const response = await app.inject({ method, url, payload, headers });
    let result;
    try {
      result = JSON.parse(response.payload);
    } catch (error) {
      result = response.payload;
    }
    return { statusCode: response.statusCode, result };
  };

  const createProperty = (extra = {}) =>
    request('POST', '/api/imoveis', {
      payload: {
        title: 'Casa no Centro',
        description: 'Casa de teste',
        type: 'casa',
        status: 'disponivel',
        address: { city: 'Curitiba', state: 'PR', street: 'Rua XV' },
        salePrice: 450000,
        bedrooms: 3,
        ...extra,
      },
    });

  const createClient = (extra = {}) =>
    request('POST', '/api/clientes', {
      payload: {
        name: 'Cliente Teste',
        phone: '11999998888',
        email: 'cliente@teste.com',
        type: 'comprador',
        ...extra,
      },
    });

  beforeAll(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
    process.env.NODE_ENV = 'test';
    mongo = await startMongo();
    await connectDb(mongo.uri);
    await mongoose.connection.dropDatabase();
    await createAdmin({ name: 'Admin Teste', email: 'admin@teste.com', password: 'senha123' });
    app = await buildServer();
    await app.ready();
    const login = await request('POST', '/api/auth/login', {
      authToken: null,
      payload: { email: 'admin@teste.com', password: 'senha123' },
    });
    expect(login.statusCode).toBe(200);
    token = login.result.token;
    userId = login.result.user.id;
  });

  afterAll(async () => {
    if (app) await app.close();
    await mongoose.disconnect();
    if (mongo) await mongo.stop();
  });

  it('responde health e protege rotas autenticadas', async () => {
    const health = await request('GET', '/api/health', { authToken: null });
    expect(health.statusCode).toBe(200);
    expect(health.result.status).toBe('online');

    const unauthorized = await request('GET', '/api/imoveis', { authToken: null });
    expect(unauthorized.statusCode).toBe(401);
  });

  it('registra, autentica e rejeita credenciais inválidas', async () => {
    const invalid = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: { name: 'Sem Senha', email: 'sem@teste.com' },
    });
    expect(invalid.statusCode).toBe(400);

    const registered = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: {
        name: 'Corretor Teste',
        email: 'corretor@teste.com',
        password: 'senha123',
        role: 'admin',
      },
    });
    expect(registered.statusCode).toBe(201);
    expect(registered.result.token).toBeTruthy();
    expect(registered.result.user.role).toBe('cliente');

    const duplicate = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: { name: 'Outro', email: 'corretor@teste.com', password: 'senha123' },
    });
    expect(duplicate.statusCode).toBe(400);

    const wrongLogin = await request('POST', '/api/auth/login', {
      authToken: null,
      payload: { email: 'corretor@teste.com', password: 'errada' },
    });
    expect(wrongLogin.statusCode).toBe(401);

    const login = await request('POST', '/api/auth/login', {
      authToken: null,
      payload: { email: 'corretor@teste.com', password: 'senha123' },
    });
    expect(login.statusCode).toBe(200);
    expect(login.result.token).toBeTruthy();
  });

  it('nega acesso por papel e só admin altera papéis', async () => {
    const registered = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: {
        name: 'Cliente Invasor',
        email: 'invasor@teste.com',
        password: 'senha123',
        role: 'admin',
      },
    });
    expect(registered.statusCode).toBe(201);
    expect(registered.result.user.role).toBe('cliente');
    const clienteToken = registered.result.token;
    const clienteId = registered.result.user.id;

    expect((await request('GET', '/api/imoveis', { authToken: clienteToken })).statusCode).toBe(200);
    for (const url of ['/api/clientes', '/api/contratos', '/api/visitas', '/api/estoque']) {
      expect((await request('GET', url, { authToken: clienteToken })).statusCode).toBe(403);
    }
    const blockedCreate = await request('POST', '/api/imoveis', {
      authToken: clienteToken,
      payload: {
        title: 'Bloqueado',
        description: 'Não deve criar',
        type: 'casa',
        address: { city: 'Curitiba', state: 'PR', street: 'Rua X' },
        salePrice: 100000,
      },
    });
    expect(blockedCreate.statusCode).toBe(403);

    const selfPromote = await request('PUT', `/api/auth/users/${clienteId}/role`, {
      authToken: clienteToken,
      payload: { role: 'admin' },
    });
    expect(selfPromote.statusCode).toBe(403);

    const adminPromote = await request('PUT', `/api/auth/users/${clienteId}/role`, {
      payload: { role: 'funcionario' },
    });
    expect(adminPromote.statusCode).toBe(200);
    expect(adminPromote.result.role).toBe('funcionario');
  });

  it('executa CRUD de imóveis', async () => {
    const created = await createProperty({ createdBy: '000000000000000000000000' });
    expect(created.statusCode).toBe(201);
    expect(created.result.title).toBe('Casa no Centro');
    expect(created.result.createdBy).toBe(userId);
    const id = created.result._id;

    const list = await request('GET', '/api/imoveis?city=curi&type=casa');
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === id)).toBe(true);

    const byId = await request('GET', `/api/imoveis/${id}`);
    expect(byId.statusCode).toBe(200);

    const updated = await request('PUT', `/api/imoveis/${id}`, {
      payload: { title: 'Casa Atualizada', status: 'reservado', salePrice: 470000 },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.title).toBe('Casa Atualizada');
    expect(updated.result.status).toBe('reservado');
    expect(updated.result.salePrice).toBe(470000);

    const invalid = await request('POST', '/api/imoveis', {
      payload: { title: 'Sem endereço', type: 'casa' },
    });
    expect(invalid.statusCode).toBe(400);

    const invalidId = await request('GET', '/api/imoveis/nao-e-id');
    expect(invalidId.statusCode).toBe(400);

    const removed = await request('DELETE', `/api/imoveis/${id}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/imoveis/${id}`);
    expect(notFound.statusCode).toBe(404);
  });

  it('executa CRUD de clientes', async () => {
    const created = await createClient({ assignedTo: '000000000000000000000000' });
    expect(created.statusCode).toBe(201);
    expect(created.result.assignedTo).toBe(userId);
    const id = created.result._id;

    const list = await request('GET', '/api/clientes?status=lead&type=comprador');
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === id)).toBe(true);

    const byId = await request('GET', `/api/clientes/${id}`);
    expect(byId.statusCode).toBe(200);

    const updated = await request('PUT', `/api/clientes/${id}`, {
      payload: { name: 'Cliente Atualizado', status: 'cliente', observations: 'Prefere casa' },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.name).toBe('Cliente Atualizado');
    expect(updated.result.status).toBe('cliente');

    const removed = await request('DELETE', `/api/clientes/${id}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/clientes/${id}`);
    expect(notFound.statusCode).toBe(404);
  });

  it('executa CRUD de contratos', async () => {
    const property = await createProperty({ title: 'Apartamento para contrato' });
    const client = await createClient({ name: 'Cliente contrato', email: 'contrato@teste.com' });
    expect(property.statusCode).toBe(201);
    expect(client.statusCode).toBe(201);

    const created = await request('POST', '/api/contratos', {
      payload: {
        property: property.result._id,
        client: client.result._id,
        type: 'aluguel',
        startDate: '2026-01-01',
        value: 2500,
        dueDay: 10,
        createdBy: '000000000000000000000000',
      },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.createdBy).toBe(userId);
    expect(created.result.value).toBe(2500);
    const id = created.result._id;

    const list = await request('GET', '/api/contratos?status=ativo&type=aluguel');
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === id)).toBe(true);
    expect(list.result.find((item) => item._id === id).property.title).toBe('Apartamento para contrato');

    const byId = await request('GET', `/api/contratos/${id}`);
    expect(byId.statusCode).toBe(200);

    const updated = await request('PUT', `/api/contratos/${id}`, {
      payload: { status: 'encerrado', value: 2600 },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.status).toBe('encerrado');
    expect(updated.result.value).toBe(2600);

    const removed = await request('DELETE', `/api/contratos/${id}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/contratos/${id}`);
    expect(notFound.statusCode).toBe(404);
  });

  it('executa CRUD de visitas', async () => {
    const property = await createProperty({ title: 'Casa para visita' });
    const client = await createClient({ name: 'Cliente visita', email: 'visita@teste.com' });
    expect(property.statusCode).toBe(201);
    expect(client.statusCode).toBe(201);

    const created = await request('POST', '/api/visitas', {
      payload: {
        property: property.result._id,
        client: client.result._id,
        scheduledDate: '2026-02-10T14:00:00.000Z',
        notes: 'Levar chaves',
        attendedBy: '000000000000000000000000',
      },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.attendedBy).toBe(userId);
    const id = created.result._id;

    const list = await request('GET', `/api/visitas?status=agendada&client=${client.result._id}`);
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === id)).toBe(true);

    const byId = await request('GET', `/api/visitas/${id}`);
    expect(byId.statusCode).toBe(200);
    expect(byId.result.property.title).toBe('Casa para visita');

    const updated = await request('PUT', `/api/visitas/${id}`, {
      payload: { status: 'realizada', feedback: 'Cliente gostou' },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.status).toBe('realizada');
    expect(updated.result.feedback).toBe('Cliente gostou');

    const removed = await request('DELETE', `/api/visitas/${id}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/visitas/${id}`);
    expect(notFound.statusCode).toBe(404);
  });

  it('executa CRUD e movimentação de estoque', async () => {
    const created = await request('POST', '/api/estoque', {
      payload: {
        name: 'Placa de sinalização',
        sku: 'PLACA-001',
        quantity: 2,
        minQuantity: 5,
        category: 'outros',
        price: 80,
      },
    });
    expect(created.statusCode).toBe(201);
    const id = created.result._id;

    const lowStock = await request('GET', '/api/estoque?lowStock=true');
    expect(lowStock.statusCode).toBe(200);
    expect(lowStock.result.some((item) => item._id === id)).toBe(true);

    const updated = await request('PUT', `/api/estoque/${id}`, {
      payload: { name: 'Placa atualizada', price: 90 },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.name).toBe('Placa atualizada');

    const stock = await request('PUT', `/api/estoque/${id}/stock`, {
      payload: { quantity: 8 },
    });
    expect(stock.statusCode).toBe(200);
    expect(stock.result.quantity).toBe(8);

    const invalidStock = await request('PUT', `/api/estoque/${id}/stock`, {
      payload: { quantity: -2 },
    });
    expect(invalidStock.statusCode).toBe(400);

    const removed = await request('DELETE', `/api/estoque/${id}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/estoque/${id}`);
    expect(notFound.statusCode).toBe(404);
  });
});
