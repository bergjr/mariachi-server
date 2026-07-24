const express = require('express');
const router = express.Router();
const hotelController = require('../controllers/hotelController');
const { protect, restrictTo } = require('../middleware/auth');

router.get('/', hotelController.getAll);
router.get('/:id', hotelController.getOne);

router.use(protect);
router.post('/', restrictTo('admin'), hotelController.create);
router.patch('/:id', restrictTo('admin'), hotelController.update);
router.delete('/:id', restrictTo('admin'), hotelController.remove);

module.exports = router;
