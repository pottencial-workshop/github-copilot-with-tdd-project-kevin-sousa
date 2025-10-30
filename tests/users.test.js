const request = require('supertest');
const app = require('../src/index');
const { resetDatabase } = require('../src/controllers/usersController');

describe('Users API', () => {
  beforeEach(() => {
    resetDatabase();
  });

  describe('GET /api/users', () => {
    test('should return an empty array initially', async () => {
      const response = await request(app)
        .get('/api/users')
        .expect(200);

      expect(response.body).toEqual([]);
    });

    test('should return all users', async () => {
      await request(app)
        .post('/api/users')
        .send({ name: 'John', lastName: 'Doe', age: 30, location: 'New York' });

      const response = await request(app)
        .get('/api/users')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(1);
    });
  });

  describe('GET /api/users/:id', () => {
    test('should return a user by id', async () => {
      const createResponse = await request(app)
        .post('/api/users')
        .send({ name: 'Jane', lastName: 'Smith', age: 25, location: 'London' });

      const userId = createResponse.body.id;

      const response = await request(app)
        .get(`/api/users/${userId}`)
        .expect(200);

      expect(response.body).toHaveProperty('id', userId);
      expect(response.body).toHaveProperty('name', 'Jane');
      expect(response.body).toHaveProperty('lastName', 'Smith');
      expect(response.body).toHaveProperty('age', 25);
      expect(response.body).toHaveProperty('location', 'London');
    });

    test('should return 404 if user not found', async () => {
      const response = await request(app)
        .get('/api/users/999999')
        .expect(404);

      expect(response.body).toHaveProperty('error', 'User not found');
    });
  });

  describe('POST /api/users', () => {
    test('should create a new user', async () => {
      const newUser = {
        name: 'Bob',
        lastName: 'Johnson',
        age: 35,
        location: 'Paris'
      };

      const response = await request(app)
        .post('/api/users')
        .send(newUser)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('name', 'Bob');
      expect(response.body).toHaveProperty('lastName', 'Johnson');
      expect(response.body).toHaveProperty('age', 35);
      expect(response.body).toHaveProperty('location', 'Paris');
    });

    test('should return 400 if name is missing', async () => {
      const response = await request(app)
        .post('/api/users')
        .send({ lastName: 'Doe', age: 30, location: 'City' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    test('should return 400 if lastName is missing', async () => {
      const response = await request(app)
        .post('/api/users')
        .send({ name: 'John', age: 30, location: 'City' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    test('should return 400 if age is missing', async () => {
      const response = await request(app)
        .post('/api/users')
        .send({ name: 'John', lastName: 'Doe', location: 'City' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    test('should return 400 if location is missing', async () => {
      const response = await request(app)
        .post('/api/users')
        .send({ name: 'John', lastName: 'Doe', age: 30 })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    test('should return 400 if age is not a number', async () => {
      const response = await request(app)
        .post('/api/users')
        .send({ name: 'John', lastName: 'Doe', age: 'invalid', location: 'City' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    test('should return 400 if age is negative', async () => {
      const response = await request(app)
        .post('/api/users')
        .send({ name: 'John', lastName: 'Doe', age: -5, location: 'City' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('PUT /api/users/:id', () => {
    test('should update a user', async () => {
      const createResponse = await request(app)
        .post('/api/users')
        .send({ name: 'Alice', lastName: 'Brown', age: 28, location: 'Berlin' });

      const userId = createResponse.body.id;

      const updateData = {
        name: 'Alice',
        lastName: 'Brown-Smith',
        age: 29,
        location: 'Munich'
      };

      const response = await request(app)
        .put(`/api/users/${userId}`)
        .send(updateData)
        .expect(200);

      expect(response.body).toHaveProperty('id', userId);
      expect(response.body).toHaveProperty('name', 'Alice');
      expect(response.body).toHaveProperty('lastName', 'Brown-Smith');
      expect(response.body).toHaveProperty('age', 29);
      expect(response.body).toHaveProperty('location', 'Munich');
    });

    test('should return 404 if user not found', async () => {
      const response = await request(app)
        .put('/api/users/999999')
        .send({ name: 'User', lastName: 'Test', age: 25, location: 'City' })
        .expect(404);

      expect(response.body).toHaveProperty('error', 'User not found');
    });

    test('should return 400 if age is invalid', async () => {
      const createResponse = await request(app)
        .post('/api/users')
        .send({ name: 'User', lastName: 'Test', age: 25, location: 'City' });

      const userId = createResponse.body.id;

      const response = await request(app)
        .put(`/api/users/${userId}`)
        .send({ age: 'invalid' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    test('should update only provided fields', async () => {
      const createResponse = await request(app)
        .post('/api/users')
        .send({ name: 'Charlie', lastName: 'Wilson', age: 40, location: 'Tokyo' });

      const userId = createResponse.body.id;

      const response = await request(app)
        .put(`/api/users/${userId}`)
        .send({ age: 41 })
        .expect(200);

      expect(response.body).toHaveProperty('name', 'Charlie');
      expect(response.body).toHaveProperty('lastName', 'Wilson');
      expect(response.body).toHaveProperty('age', 41);
      expect(response.body).toHaveProperty('location', 'Tokyo');
    });
  });

  describe('DELETE /api/users/:id', () => {
    test('should delete a user', async () => {
      const createResponse = await request(app)
        .post('/api/users')
        .send({ name: 'David', lastName: 'Lee', age: 32, location: 'Seoul' });

      const userId = createResponse.body.id;

      const response = await request(app)
        .delete(`/api/users/${userId}`)
        .expect(200);

      expect(response.body).toHaveProperty('message', 'User deleted successfully');

      await request(app)
        .get(`/api/users/${userId}`)
        .expect(404);
    });

    test('should return 404 if user not found', async () => {
      const response = await request(app)
        .delete('/api/users/999999')
        .expect(404);

      expect(response.body).toHaveProperty('error', 'User not found');
    });
  });
});
