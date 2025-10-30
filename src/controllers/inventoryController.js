let inventory = [];

const resetDatabase = () => {
  inventory = [];
};

const getAllInventory = (req, res) => {
  res.json(inventory);
};

const getInventoryByProductId = (req, res) => {
  const productId = parseInt(req.params.productId);
  const item = inventory.find(i => i.productId === productId);

  if (!item) {
    return res.status(404).json({ error: 'Inventory not found for this product' });
  }

  res.json(item);
};

const createInventory = (req, res) => {
  const { productId, quantity } = req.body;

  if (!productId) {
    return res.status(400).json({ error: 'Product ID is required' });
  }

  if (quantity === undefined || quantity === null) {
    return res.status(400).json({ error: 'Quantity is required' });
  }

  if (typeof quantity !== 'number' || isNaN(quantity)) {
    return res.status(400).json({ error: 'Quantity must be a valid number' });
  }

  if (quantity < 0) {
    return res.status(400).json({ error: 'Quantity must be a positive number' });
  }

  const existingItem = inventory.find(i => i.productId === productId);
  if (existingItem) {
    return res.status(400).json({ error: 'Inventory already exists for this product' });
  }

  const newItem = {
    productId,
    quantity
  };

  inventory.push(newItem);
  res.status(201).json(newItem);
};

const updateInventory = (req, res) => {
  const productId = parseInt(req.params.productId);
  const { quantity } = req.body;

  const itemIndex = inventory.findIndex(i => i.productId === productId);

  if (itemIndex === -1) {
    return res.status(404).json({ error: 'Inventory not found for this product' });
  }

  if (quantity !== undefined) {
    if (typeof quantity !== 'number' || isNaN(quantity)) {
      return res.status(400).json({ error: 'Quantity must be a valid number' });
    }

    if (quantity < 0) {
      return res.status(400).json({ error: 'Quantity must be a positive number' });
    }

    inventory[itemIndex].quantity = quantity;
  }

  res.json(inventory[itemIndex]);
};

const deleteInventory = (req, res) => {
  const productId = parseInt(req.params.productId);
  const itemIndex = inventory.findIndex(i => i.productId === productId);

  if (itemIndex === -1) {
    return res.status(404).json({ error: 'Inventory not found for this product' });
  }

  inventory.splice(itemIndex, 1);
  res.json({ message: 'Inventory deleted successfully' });
};

const addInventoryQuantity = (req, res) => {
  const productId = parseInt(req.params.productId);
  const { quantity } = req.body;

  const itemIndex = inventory.findIndex(i => i.productId === productId);

  if (itemIndex === -1) {
    return res.status(404).json({ error: 'Inventory not found for this product' });
  }

  if (!quantity || typeof quantity !== 'number' || isNaN(quantity) || quantity < 0) {
    return res.status(400).json({ error: 'Valid quantity is required' });
  }

  inventory[itemIndex].quantity += quantity;
  res.json(inventory[itemIndex]);
};

const removeInventoryQuantity = (req, res) => {
  const productId = parseInt(req.params.productId);
  const { quantity } = req.body;

  const itemIndex = inventory.findIndex(i => i.productId === productId);

  if (itemIndex === -1) {
    return res.status(404).json({ error: 'Inventory not found for this product' });
  }

  if (!quantity || typeof quantity !== 'number' || isNaN(quantity) || quantity < 0) {
    return res.status(400).json({ error: 'Valid quantity is required' });
  }

  if (inventory[itemIndex].quantity < quantity) {
    return res.status(400).json({ error: 'Insufficient quantity in inventory' });
  }

  inventory[itemIndex].quantity -= quantity;
  res.json(inventory[itemIndex]);
};

module.exports = {
  getAllInventory,
  getInventoryByProductId,
  createInventory,
  updateInventory,
  deleteInventory,
  addInventoryQuantity,
  removeInventoryQuantity,
  resetDatabase
};
