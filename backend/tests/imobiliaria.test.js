const fs = require('fs');
const path = require('path');
const Client = require('../src/models/clientModel');

const src = path.join(__dirname, '..', 'src');

describe('Imobiliária - Clientes e imóveis', () => {
  it('deve conter models, controllers e rotas do domínio', () => {
    [
      'models/clientModel.js',
      'models/propertyModel.js',
      'models/contractModel.js',
      'models/visitModel.js',
      'controllers/clientController.js',
      'controllers/propertyController.js',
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

  it('rotas imobiliárias devem ser routers do Express', () => {
    ['clients', 'properties', 'contracts', 'visits'].forEach((r) => {
      const router = require(`../src/routes/${r}`);
      expect(typeof router).toBe('function');
    });
  });
});
