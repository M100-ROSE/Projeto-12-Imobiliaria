const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const Property = require('../src/models/propertyModel');
const Client = require('../src/models/clientModel');
const Contract = require('../src/models/contractModel');
const Visit = require('../src/models/visitModel');

describe('Imobiliaria API', () => {
  beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI_TEST || 'mongodb://localhost:27017/erp_test');
  });

  afterAll(async () => {
    await Property.deleteMany({});
    await Client.deleteMany({});
    await Contract.deleteMany({});
    await Visit.deleteMany({});
    await mongoose.connection.close();
  });

  describe('POST /api/properties', () => {
    it('deve criar um novo imóvel', async () => {
      const propertyData = {
        title: 'Apartamento Teste',
        type: 'apartamento',
        status: 'disponivel',
        price: 300000,
      };

      const res = await request(app)
        .post('/api/properties')
        .send(propertyData);

      expect(res.statusCode).toEqual(201);
      expect(res.body.title).toBe('Apartamento Teste');
      expect(res.body.type).toBe('apartamento');
      expect(res.body.price).toBe(300000);
    });
  });

  describe('GET /api/properties', () => {
    it('deve listar imóveis', async () => {
      await Property.create({
        title: 'Casa Teste',
        type: 'casa',
        status: 'disponivel',
        price: 500000,
      });

      const res = await request(app).get('/api/properties');

      expect(res.statusCode).toEqual(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);
    });
  });
});
