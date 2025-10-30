const express = require('express');
const router = express.Router();
const productsController = require('../controllers/productsController');

// GET /api/products - Listar todos os produtos
router.get('/', productsController.getAllProducts);

// GET /api/products/:id - Buscar produto por ID
router.get('/:id', productsController.getProductById);

// POST /api/products - Criar novo produto
router.post('/', productsController.createProduct);

// PUT /api/products/:id - Atualizar produto
router.put('/:id', productsController.updateProduct);

// DELETE /api/products/:id - Deletar produto
router.delete('/:id', productsController.deleteProduct);

module.exports = router;
