// Base de dados em memória
let products = [];
let nextId = 1;

// Helper para resetar o banco (útil para testes)
const resetDatabase = () => {
  products = [];
  nextId = 1;
};

// GET /api/products - Listar todos os produtos
const getAllProducts = (req, res) => {
  res.json(products);
};

// GET /api/products/:id - Buscar produto por ID
const getProductById = (req, res) => {
  const id = parseInt(req.params.id);
  const product = products.find(p => p.id === id);

  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  res.json(product);
};

// POST /api/products - Criar novo produto
const createProduct = (req, res) => {
  const { name, price } = req.body;

  // Validações
  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }

  if (price === undefined || price === null) {
    return res.status(400).json({ error: 'Price is required' });
  }

  if (typeof price !== 'number' || isNaN(price)) {
    return res.status(400).json({ error: 'Price must be a valid number' });
  }

  const newProduct = {
    id: nextId++,
    name,
    price
  };

  products.push(newProduct);
  res.status(201).json(newProduct);
};

// PUT /api/products/:id - Atualizar produto
const updateProduct = (req, res) => {
  const id = parseInt(req.params.id);
  const { name, price } = req.body;

  const productIndex = products.findIndex(p => p.id === id);

  if (productIndex === -1) {
    return res.status(404).json({ error: 'Product not found' });
  }

  // Validações
  if (price !== undefined && (typeof price !== 'number' || isNaN(price))) {
    return res.status(400).json({ error: 'Price must be a valid number' });
  }

  // Atualiza apenas os campos fornecidos
  if (name !== undefined) {
    products[productIndex].name = name;
  }

  if (price !== undefined) {
    products[productIndex].price = price;
  }

  res.json(products[productIndex]);
};

// DELETE /api/products/:id - Deletar produto
const deleteProduct = (req, res) => {
  const id = parseInt(req.params.id);
  const productIndex = products.findIndex(p => p.id === id);

  if (productIndex === -1) {
    return res.status(404).json({ error: 'Product not found' });
  }

  products.splice(productIndex, 1);
  res.json({ message: 'Product deleted successfully' });
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  resetDatabase
};
