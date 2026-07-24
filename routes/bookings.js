const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { protect, restrictTo } = require('../middleware/auth');

router.use(protect);

router.get('/mine', bookingController.getMine);
router.get('/', restrictTo('admin'), bookingController.getAll);
router.get('/:id', bookingController.getOne);
router.post('/', bookingController.create);
router.patch('/:id', bookingController.update);
router.delete('/:id', bookingController.remove);

module.exports = router;
