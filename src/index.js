const express = require('express');
const productsRoutes = require('./routes/products');
const usersRoutes = require('./routes/users');
const locationsRoutes = require('./routes/locations');
const inventoryRoutes = require('./routes/inventory');
const cartRoutes = require('./routes/cart');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse JSON
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'API is running successfully' });
});

// Products routes
app.use('/api/products', productsRoutes);

// Users routes
app.use('/api/users', usersRoutes);

// Locations routes
app.use('/api/locations', locationsRoutes);

// Inventory routes
app.use('/api/inventory', inventoryRoutes);

// Cart routes
app.use('/api/cart', cartRoutes);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando na porta ${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/health`);
  });
}

module.exports = app;