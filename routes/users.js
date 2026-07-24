const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect, restrictTo } = require('../middleware/auth');

router.use(protect);

router.get('/', restrictTo('admin'), userController.getAll);
router.get('/:id', userController.getOne);
router.patch('/:id', userController.update);
router.delete('/:id', restrictTo('admin'), userController.remove);

module.exports = router;
