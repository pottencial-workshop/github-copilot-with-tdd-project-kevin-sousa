const { resetDatabase: getProducts } = require('./productsController');
const { resetDatabase: getInventory } = require('./inventoryController');

let carts = {};

const resetDatabase = () => {
  carts = {};
};

const findProductById = (productId) => {
  const productsModule = require('./productsController');
  const productsData = require('./productsController');
  
  const express = require('express');
  const app = express();
  const mockReq = {};
  const mockRes = {
    json: (data) => data,
    status: (code) => ({
      json: (data) => ({ statusCode: code, data })
    })
  };
  
  let productResult = null;
  const originalGetProductById = require('./productsController').getProductById;
  
  const products = getAllProductsData();
  return products.find(p => p.id === productId);
};

const getAllProductsData = () => {
  try {
    const productsController = require('./productsController');
    const products = [];
    const mockReq = {};
    const mockRes = {
      json: (data) => { products.push(...data); }
    };
    productsController.getAllProducts(mockReq, mockRes);
    return products;
  } catch (error) {
    return [];
  }
};

const getInventoryData = () => {
  try {
    const inventoryController = require('./inventoryController');
    const inventory = [];
    const mockReq = {};
    const mockRes = {
      json: (data) => { inventory.push(...data); }
    };
    inventoryController.getAllInventory(mockReq, mockRes);
    return inventory;
  } catch (error) {
    return [];
  }
};

const calculateCartTotal = (items) => {
  return items.reduce((total, item) => total + (item.price * item.quantity), 0);
};

const getCart = (req, res) => {
  const userId = parseInt(req.params.userId);
  
  if (!carts[userId]) {
    carts[userId] = {
      userId,
      items: [],
      total: 0
    };
  }
  
  res.json(carts[userId]);
};

const addItemToCart = (req, res) => {
  const userId = parseInt(req.params.userId);
  const { productId, quantity } = req.body;
  
  if (!productId) {
    return res.status(400).json({ error: 'Product ID is required' });
  }
  
  if (!quantity || typeof quantity !== 'number' || quantity <= 0) {
    return res.status(400).json({ error: 'Valid quantity is required' });
  }
  
  const products = getAllProductsData();
  const product = products.find(p => p.id === productId);
  
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  
  const inventory = getInventoryData();
  const inventoryItem = inventory.find(i => i.productId === productId);
  
  if (!inventoryItem) {
    return res.status(404).json({ error: 'Inventory not found for this product' });
  }
  
  if (!carts[userId]) {
    carts[userId] = {
      userId,
      items: [],
      total: 0
    };
  }
  
  const existingItem = carts[userId].items.find(item => item.productId === productId);
  const currentQuantityInCart = existingItem ? existingItem.quantity : 0;
  const totalQuantityNeeded = currentQuantityInCart + quantity;
  
  if (inventoryItem.quantity < totalQuantityNeeded) {
    return res.status(400).json({ error: 'Insufficient inventory' });
  }
  
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    carts[userId].items.push({
      productId,
      quantity,
      price: product.price
    });
  }
  
  carts[userId].total = calculateCartTotal(carts[userId].items);
  
  res.status(201).json(carts[userId]);
};

const updateCartItem = (req, res) => {
  const userId = parseInt(req.params.userId);
  const productId = parseInt(req.params.productId);
  const { quantity } = req.body;
  
  if (!quantity || typeof quantity !== 'number' || quantity <= 0) {
    return res.status(400).json({ error: 'Valid quantity is required' });
  }
  
  if (!carts[userId]) {
    return res.status(404).json({ error: 'Item not found in cart' });
  }
  
  const itemIndex = carts[userId].items.findIndex(item => item.productId === productId);
  
  if (itemIndex === -1) {
    return res.status(404).json({ error: 'Item not found in cart' });
  }
  
  const inventory = getInventoryData();
  const inventoryItem = inventory.find(i => i.productId === productId);
  
  if (!inventoryItem || inventoryItem.quantity < quantity) {
    return res.status(400).json({ error: 'Insufficient inventory' });
  }
  
  carts[userId].items[itemIndex].quantity = quantity;
  carts[userId].total = calculateCartTotal(carts[userId].items);
  
  res.json(carts[userId]);
};

const removeCartItem = (req, res) => {
  const userId = parseInt(req.params.userId);
  const productId = parseInt(req.params.productId);
  
  if (!carts[userId]) {
    return res.status(404).json({ error: 'Item not found in cart' });
  }
  
  const itemIndex = carts[userId].items.findIndex(item => item.productId === productId);
  
  if (itemIndex === -1) {
    return res.status(404).json({ error: 'Item not found in cart' });
  }
  
  carts[userId].items.splice(itemIndex, 1);
  carts[userId].total = calculateCartTotal(carts[userId].items);
  
  res.json(carts[userId]);
};

const clearCart = (req, res) => {
  const userId = parseInt(req.params.userId);
  
  carts[userId] = {
    userId,
    items: [],
    total: 0
  };
  
  res.json(carts[userId]);
};

module.exports = {
  getCart,
  addItemToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  resetDatabase
};
