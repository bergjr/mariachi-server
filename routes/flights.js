const express = require('express');
const router = express.Router();
const flightController = require('../controllers/flightController');
const { protect, restrictTo } = require('../middleware/auth');

router.get('/', flightController.getAll);
router.get('/:id', flightController.getOne);

router.use(protect);
router.post('/', restrictTo('admin'), flightController.create);
router.patch('/:id', restrictTo('admin'), flightController.update);
router.delete('/:id', restrictTo('admin'), flightController.remove);

module.exports = router;
