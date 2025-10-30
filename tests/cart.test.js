const request = require('supertest');
const app = require('../src/index');
const { resetDatabase: resetCart } = require('../src/controllers/cartController');
const { resetDatabase: resetProducts } = require('../src/controllers/productsController');
const { resetDatabase: resetInventory } = require('../src/controllers/inventoryController');

describe('Cart API', () => {
  beforeEach(() => {
    resetCart();
    resetProducts();
    resetInventory();
  });

  describe('GET /api/cart/:userId', () => {
    test('should return empty cart for new user', async () => {
      const response = await request(app)
        .get('/api/cart/1')
        .expect(200);

      expect(response.body).toHaveProperty('userId', 1);
      expect(response.body).toHaveProperty('items', []);
      expect(response.body).toHaveProperty('total', 0);
    });

    test('should return cart with items', async () => {
      const product = await request(app)
        .post('/api/products')
        .send({ name: 'Mouse', price: 50 });

      await request(app)
        .post('/api/inventory')
        .send({ productId: product.body.id, quantity: 10 });

      await request(app)
        .post('/api/cart/1/items')
        .send({ productId: product.body.id, quantity: 2 });

      const response = await request(app)
        .get('/api/cart/1')
        .expect(200);

      expect(response.body.items.length).toBe(1);
      expect(response.body.total).toBe(100);
    });
  });

  describe('POST /api/cart/:userId/items', () => {
    test('should add item to cart', async () => {
      const product = await request(app)
        .post('/api/products')
        .send({ name: 'Teclado', price: 150 });

      await request(app)
        .post('/api/inventory')
        .send({ productId: product.body.id, quantity: 5 });

      const response = await request(app)
        .post('/api/cart/1/items')
        .send({ productId: product.body.id, quantity: 1 })
        .expect(201);

      expect(response.body.items.length).toBe(1);
      expect(response.body.items[0]).toHaveProperty('productId', product.body.id);
      expect(response.body.items[0]).toHaveProperty('quantity', 1);
      expect(response.body.items[0]).toHaveProperty('price', 150);
      expect(response.body).toHaveProperty('total', 150);
    });

    test('should increase quantity if item already in cart', async () => {
      const product = await request(app)
        .post('/api/products')
        .send({ name: 'Monitor', price: 800 });

      await request(app)
        .post('/api/inventory')
        .send({ productId: product.body.id, quantity: 10 });

      await request(app)
        .post('/api/cart/1/items')
        .send({ productId: product.body.id, quantity: 1 });

      const response = await request(app)
        .post('/api/cart/1/items')
        .send({ productId: product.body.id, quantity: 2 })
        .expect(201);

      expect(response.body.items.length).toBe(1);
      expect(response.body.items[0].quantity).toBe(3);
      expect(response.body.total).toBe(2400);
    });

    test('should return 400 if productId is missing', async () => {
      const response = await request(app)
        .post('/api/cart/1/items')
        .send({ quantity: 1 })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    test('should return 400 if quantity is missing', async () => {
      const response = await request(app)
        .post('/api/cart/1/items')
        .send({ productId: 1 })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    test('should return 400 if quantity is invalid', async () => {
      const response = await request(app)
        .post('/api/cart/1/items')
        .send({ productId: 1, quantity: 0 })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    test('should return 404 if product not found', async () => {
      const response = await request(app)
        .post('/api/cart/1/items')
        .send({ productId: 999999, quantity: 1 })
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Product not found');
    });

    test('should return 400 if insufficient inventory', async () => {
      const product = await request(app)
        .post('/api/products')
        .send({ name: 'Webcam', price: 200 });

      await request(app)
        .post('/api/inventory')
        .send({ productId: product.body.id, quantity: 2 });

      const response = await request(app)
        .post('/api/cart/1/items')
        .send({ productId: product.body.id, quantity: 5 })
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Insufficient inventory');
    });

    test('should return 404 if no inventory for product', async () => {
      const product = await request(app)
        .post('/api/products')
        .send({ name: 'Headset', price: 300 });

      const response = await request(app)
        .post('/api/cart/1/items')
        .send({ productId: product.body.id, quantity: 1 })
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Inventory not found for this product');
    });
  });

  describe('PUT /api/cart/:userId/items/:productId', () => {
    test('should update item quantity in cart', async () => {
      const product = await request(app)
        .post('/api/products')
        .send({ name: 'SSD', price: 400 });

      await request(app)
        .post('/api/inventory')
        .send({ productId: product.body.id, quantity: 10 });

      await request(app)
        .post('/api/cart/1/items')
        .send({ productId: product.body.id, quantity: 2 });

      const response = await request(app)
        .put(`/api/cart/1/items/${product.body.id}`)
        .send({ quantity: 3 })
        .expect(200);

      expect(response.body.items[0].quantity).toBe(3);
      expect(response.body.total).toBe(1200);
    });

    test('should return 404 if item not in cart', async () => {
      const response = await request(app)
        .put('/api/cart/1/items/999999')
        .send({ quantity: 2 })
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Item not found in cart');
    });

    test('should return 400 if insufficient inventory', async () => {
      const product = await request(app)
        .post('/api/products')
        .send({ name: 'RAM', price: 500 });

      await request(app)
        .post('/api/inventory')
        .send({ productId: product.body.id, quantity: 5 });

      await request(app)
        .post('/api/cart/1/items')
        .send({ productId: product.body.id, quantity: 2 });

      const response = await request(app)
        .put(`/api/cart/1/items/${product.body.id}`)
        .send({ quantity: 10 })
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Insufficient inventory');
    });
  });

  describe('DELETE /api/cart/:userId/items/:productId', () => {
    test('should remove item from cart', async () => {
      const product = await request(app)
        .post('/api/products')
        .send({ name: 'GPU', price: 2500 });

      await request(app)
        .post('/api/inventory')
        .send({ productId: product.body.id, quantity: 5 });

      await request(app)
        .post('/api/cart/1/items')
        .send({ productId: product.body.id, quantity: 1 });

      const response = await request(app)
        .delete(`/api/cart/1/items/${product.body.id}`)
        .expect(200);

      expect(response.body.items.length).toBe(0);
      expect(response.body.total).toBe(0);
    });

    test('should return 404 if item not in cart', async () => {
      const response = await request(app)
        .delete('/api/cart/1/items/999999')
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Item not found in cart');
    });
  });

  describe('DELETE /api/cart/:userId', () => {
    test('should clear entire cart', async () => {
      const product1 = await request(app)
        .post('/api/products')
        .send({ name: 'Mouse', price: 50 });

      const product2 = await request(app)
        .post('/api/products')
        .send({ name: 'Teclado', price: 150 });

      await request(app)
        .post('/api/inventory')
        .send({ productId: product1.body.id, quantity: 10 });

      await request(app)
        .post('/api/inventory')
        .send({ productId: product2.body.id, quantity: 10 });

      await request(app)
        .post('/api/cart/1/items')
        .send({ productId: product1.body.id, quantity: 2 });

      await request(app)
        .post('/api/cart/1/items')
        .send({ productId: product2.body.id, quantity: 1 });

      const response = await request(app)
        .delete('/api/cart/1')
        .expect(200);

      expect(response.body.items.length).toBe(0);
      expect(response.body.total).toBe(0);
    });
  });
});
