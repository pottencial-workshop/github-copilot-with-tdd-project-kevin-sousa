const request = require('supertest');
const app = require('../src/index');
const { resetDatabase } = require('../src/controllers/productsController');

describe('Products API', () => {
  // Reset database before each test
  beforeEach(() => {
    resetDatabase();
  });

  // GET /api/products - Listar todos os produtos
  describe('GET /api/products', () => {
    test('should return an empty array initially', async () => {
      const response = await request(app)
        .get('/api/products')
        .expect(200);

      expect(response.body).toEqual([]);
    });

    test('should return all products', async () => {
      // Primeiro cria um produto
      await request(app)
        .post('/api/products')
        .send({ name: 'Notebook', price: 3500 });

      const response = await request(app)
        .get('/api/products')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });
  });

  // GET /api/products/:id - Buscar produto por ID
  describe('GET /api/products/:id', () => {
    test('should return a product by id', async () => {
      // Cria um produto
      const createResponse = await request(app)
        .post('/api/products')
        .send({ name: 'Mouse', price: 50 });

      const productId = createResponse.body.id;

      const response = await request(app)
        .get(`/api/products/${productId}`)
        .expect(200);

      expect(response.body).toHaveProperty('id', productId);
      expect(response.body).toHaveProperty('name', 'Mouse');
      expect(response.body).toHaveProperty('price', 50);
    });

    test('should return 404 if product not found', async () => {
      const response = await request(app)
        .get('/api/products/999999')
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Product not found');
    });
  });

  // POST /api/products - Criar novo produto
  describe('POST /api/products', () => {
    test('should create a new product', async () => {
      const newProduct = {
        name: 'Teclado',
        price: 150
      };

      const response = await request(app)
        .post('/api/products')
        .send(newProduct)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('name', 'Teclado');
      expect(response.body).toHaveProperty('price', 150);
    });

    test('should return 400 if name is missing', async () => {
      const response = await request(app)
        .post('/api/products')
        .send({ price: 100 })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    test('should return 400 if price is missing', async () => {
      const response = await request(app)
        .post('/api/products')
        .send({ name: 'Product' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    test('should return 400 if price is not a number', async () => {
      const response = await request(app)
        .post('/api/products')
        .send({ name: 'Product', price: 'invalid' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  // PUT /api/products/:id - Atualizar produto
  describe('PUT /api/products/:id', () => {
    test('should update a product', async () => {
      // Cria um produto
      const createResponse = await request(app)
        .post('/api/products')
        .send({ name: 'Monitor', price: 800 });

      const productId = createResponse.body.id;

      const updateData = {
        name: 'Monitor 4K',
        price: 1200
      };

      const response = await request(app)
        .put(`/api/products/${productId}`)
        .send(updateData)
        .expect(200);

      expect(response.body).toHaveProperty('id', productId);
      expect(response.body).toHaveProperty('name', 'Monitor 4K');
      expect(response.body).toHaveProperty('price', 1200);
    });

    test('should return 404 if product not found', async () => {
      const response = await request(app)
        .put('/api/products/999999')
        .send({ name: 'Product', price: 100 })
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Product not found');
    });

    test('should return 400 if data is invalid', async () => {
      // Cria um produto
      const createResponse = await request(app)
        .post('/api/products')
        .send({ name: 'Product', price: 100 });

      const productId = createResponse.body.id;

      const response = await request(app)
        .put(`/api/products/${productId}`)
        .send({ price: 'invalid' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  // DELETE /api/products/:id - Deletar produto
  describe('DELETE /api/products/:id', () => {
    test('should delete a product', async () => {
      // Cria um produto
      const createResponse = await request(app)
        .post('/api/products')
        .send({ name: 'Webcam', price: 200 });

      const productId = createResponse.body.id;

      const response = await request(app)
        .delete(`/api/products/${productId}`)
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Product deleted successfully');

      // Verifica se foi deletado
      await request(app)
        .get(`/api/products/${productId}`)
        .expect(404);
    });

    test('should return 404 if product not found', async () => {
      const response = await request(app)
        .delete('/api/products/999999')
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Product not found');
    });
  });
});
