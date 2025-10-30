const request = require('supertest');
const app = require('../src/index');
const { resetDatabase: resetInventory } = require('../src/controllers/inventoryController');
const { resetDatabase: resetProducts } = require('../src/controllers/productsController');

describe('Inventory API', () => {
  beforeEach(() => {
    resetInventory();
    resetProducts();
  });

  describe('GET /api/inventory', () => {
    test('should return an empty array initially', async () => {
      const response = await request(app)
        .get('/api/inventory')
        .expect(200);

      expect(response.body).toEqual([]);
    });

    test('should return all inventory items', async () => {
      const product = await request(app)
        .post('/api/products')
        .send({ name: 'Notebook', price: 3500 });

      await request(app)
        .post('/api/inventory')
        .send({ productId: product.body.id, quantity: 10 });

      const response = await request(app)
        .get('/api/inventory')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(1);
    });
  });

  describe('GET /api/inventory/:productId', () => {
    test('should return inventory for a product', async () => {
      const product = await request(app)
        .post('/api/products')
        .send({ name: 'Mouse', price: 50 });

      await request(app)
        .post('/api/inventory')
        .send({ productId: product.body.id, quantity: 25 });

      const response = await request(app)
        .get(`/api/inventory/${product.body.id}`)
        .expect(200);

      expect(response.body).toHaveProperty('productId', product.body.id);
      expect(response.body).toHaveProperty('quantity', 25);
    });

    test('should return 404 if inventory not found for product', async () => {
      const response = await request(app)
        .get('/api/inventory/999999')
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Inventory not found for this product');
    });
  });

  describe('POST /api/inventory', () => {
    test('should create new inventory entry', async () => {
      const product = await request(app)
        .post('/api/products')
        .send({ name: 'Teclado', price: 150 });

      const response = await request(app)
        .post('/api/inventory')
        .send({ productId: product.body.id, quantity: 15 })
        .expect(201);

      expect(response.body).toHaveProperty('productId', product.body.id);
      expect(response.body).toHaveProperty('quantity', 15);
    });

    test('should return 400 if productId is missing', async () => {
      const response = await request(app)
        .post('/api/inventory')
        .send({ quantity: 10 })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    test('should return 400 if quantity is missing', async () => {
      const response = await request(app)
        .post('/api/inventory')
        .send({ productId: 1 })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    test('should return 400 if quantity is not a number', async () => {
      const response = await request(app)
        .post('/api/inventory')
        .send({ productId: 1, quantity: 'invalid' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    test('should return 400 if quantity is negative', async () => {
      const response = await request(app)
        .post('/api/inventory')
        .send({ productId: 1, quantity: -5 })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    test('should return 400 if inventory already exists for product', async () => {
      const product = await request(app)
        .post('/api/products')
        .send({ name: 'Monitor', price: 800 });

      await request(app)
        .post('/api/inventory')
        .send({ productId: product.body.id, quantity: 5 });

      const response = await request(app)
        .post('/api/inventory')
        .send({ productId: product.body.id, quantity: 10 })
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Inventory already exists for this product');
    });
  });

  describe('PUT /api/inventory/:productId', () => {
    test('should update inventory quantity', async () => {
      const product = await request(app)
        .post('/api/products')
        .send({ name: 'Webcam', price: 200 });

      await request(app)
        .post('/api/inventory')
        .send({ productId: product.body.id, quantity: 20 });

      const response = await request(app)
        .put(`/api/inventory/${product.body.id}`)
        .send({ quantity: 30 })
        .expect(200);

      expect(response.body).toHaveProperty('productId', product.body.id);
      expect(response.body).toHaveProperty('quantity', 30);
    });

    test('should return 404 if inventory not found', async () => {
      const response = await request(app)
        .put('/api/inventory/999999')
        .send({ quantity: 10 })
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Inventory not found for this product');
    });

    test('should return 400 if quantity is invalid', async () => {
      const product = await request(app)
        .post('/api/products')
        .send({ name: 'Headset', price: 300 });

      await request(app)
        .post('/api/inventory')
        .send({ productId: product.body.id, quantity: 10 });

      const response = await request(app)
        .put(`/api/inventory/${product.body.id}`)
        .send({ quantity: -5 })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('DELETE /api/inventory/:productId', () => {
    test('should delete inventory entry', async () => {
      const product = await request(app)
        .post('/api/products')
        .send({ name: 'SSD', price: 400 });

      await request(app)
        .post('/api/inventory')
        .send({ productId: product.body.id, quantity: 50 });

      const response = await request(app)
        .delete(`/api/inventory/${product.body.id}`)
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Inventory deleted successfully');

      await request(app)
        .get(`/api/inventory/${product.body.id}`)
        .expect(404);
    });

    test('should return 404 if inventory not found', async () => {
      const response = await request(app)
        .delete('/api/inventory/999999')
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Inventory not found for this product');
    });
  });

  describe('POST /api/inventory/:productId/add', () => {
    test('should add quantity to existing inventory', async () => {
      const product = await request(app)
        .post('/api/products')
        .send({ name: 'RAM', price: 500 });

      await request(app)
        .post('/api/inventory')
        .send({ productId: product.body.id, quantity: 10 });

      const response = await request(app)
        .post(`/api/inventory/${product.body.id}/add`)
        .send({ quantity: 5 })
        .expect(200);

      expect(response.body).toHaveProperty('quantity', 15);
    });

    test('should return 404 if inventory not found', async () => {
      const response = await request(app)
        .post('/api/inventory/999999/add')
        .send({ quantity: 5 })
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Inventory not found for this product');
    });
  });

  describe('POST /api/inventory/:productId/remove', () => {
    test('should remove quantity from existing inventory', async () => {
      const product = await request(app)
        .post('/api/products')
        .send({ name: 'GPU', price: 2500 });

      await request(app)
        .post('/api/inventory')
        .send({ productId: product.body.id, quantity: 20 });

      const response = await request(app)
        .post(`/api/inventory/${product.body.id}/remove`)
        .send({ quantity: 5 })
        .expect(200);

      expect(response.body).toHaveProperty('quantity', 15);
    });

    test('should return 400 if not enough quantity', async () => {
      const product = await request(app)
        .post('/api/products')
        .send({ name: 'CPU', price: 1500 });

      await request(app)
        .post('/api/inventory')
        .send({ productId: product.body.id, quantity: 5 });

      const response = await request(app)
        .post(`/api/inventory/${product.body.id}/remove`)
        .send({ quantity: 10 })
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Insufficient quantity in inventory');
    });

    test('should return 404 if inventory not found', async () => {
      const response = await request(app)
        .post('/api/inventory/999999/remove')
        .send({ quantity: 5 })
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Inventory not found for this product');
    });
  });
});
