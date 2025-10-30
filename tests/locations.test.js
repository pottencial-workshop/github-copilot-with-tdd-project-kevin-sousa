const request = require('supertest');
const app = require('../src/index');
const { resetDatabase } = require('../src/controllers/locationsController');

describe('Locations API', () => {
  beforeEach(() => {
    resetDatabase();
  });

  describe('GET /api/locations', () => {
    test('should return an empty array initially', async () => {
      const response = await request(app)
        .get('/api/locations')
        .expect(200);

      expect(response.body).toEqual([]);
    });

    test('should return all locations', async () => {
      await request(app)
        .post('/api/locations')
        .send({ name: 'São Paulo' });

      const response = await request(app)
        .get('/api/locations')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(1);
    });
  });

  describe('GET /api/locations/:id', () => {
    test('should return a location by id', async () => {
      const createResponse = await request(app)
        .post('/api/locations')
        .send({ name: 'Rio de Janeiro' });

      const locationId = createResponse.body.id;

      const response = await request(app)
        .get(`/api/locations/${locationId}`)
        .expect(200);

      expect(response.body).toHaveProperty('id', locationId);
      expect(response.body).toHaveProperty('name', 'Rio de Janeiro');
    });

    test('should return 404 if location not found', async () => {
      const response = await request(app)
        .get('/api/locations/999999')
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Location not found');
    });
  });

  describe('POST /api/locations', () => {
    test('should create a new location', async () => {
      const newLocation = {
        name: 'Belo Horizonte'
      };

      const response = await request(app)
        .post('/api/locations')
        .send(newLocation)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('name', 'Belo Horizonte');
    });

    test('should return 400 if name is missing', async () => {
      const response = await request(app)
        .post('/api/locations')
        .send({})
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('PUT /api/locations/:id', () => {
    test('should update a location', async () => {
      const createResponse = await request(app)
        .post('/api/locations')
        .send({ name: 'Curitiba' });

      const locationId = createResponse.body.id;

      const updateData = {
        name: 'Curitiba - PR'
      };

      const response = await request(app)
        .put(`/api/locations/${locationId}`)
        .send(updateData)
        .expect(200);

      expect(response.body).toHaveProperty('id', locationId);
      expect(response.body).toHaveProperty('name', 'Curitiba - PR');
    });

    test('should return 404 if location not found', async () => {
      const response = await request(app)
        .put('/api/locations/999999')
        .send({ name: 'Location' })
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Location not found');
    });

    test('should return 400 if name is missing', async () => {
      const createResponse = await request(app)
        .post('/api/locations')
        .send({ name: 'Location' });

      const locationId = createResponse.body.id;

      const response = await request(app)
        .put(`/api/locations/${locationId}`)
        .send({})
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('DELETE /api/locations/:id', () => {
    test('should delete a location', async () => {
      const createResponse = await request(app)
        .post('/api/locations')
        .send({ name: 'Porto Alegre' });

      const locationId = createResponse.body.id;

      const response = await request(app)
        .delete(`/api/locations/${locationId}`)
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Location deleted successfully');

      await request(app)
        .get(`/api/locations/${locationId}`)
        .expect(404);
    });

    test('should return 404 if location not found', async () => {
      const response = await request(app)
        .delete('/api/locations/999999')
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Location not found');
    });
  });
});
