const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');

router.get('/', inventoryController.getAllInventory);
router.get('/:productId', inventoryController.getInventoryByProductId);
router.post('/', inventoryController.createInventory);
router.put('/:productId', inventoryController.updateInventory);
router.delete('/:productId', inventoryController.deleteInventory);
router.post('/:productId/add', inventoryController.addInventoryQuantity);
router.post('/:productId/remove', inventoryController.removeInventoryQuantity);

module.exports = router;
