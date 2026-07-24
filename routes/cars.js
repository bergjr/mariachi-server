const express = require('express');
const router = express.Router();
const carController = require('../controllers/carController');
const { protect, restrictTo } = require('../middleware/auth');

router.get('/', carController.getAll);
router.get('/:id', carController.getOne);

router.use(protect);
router.post('/', restrictTo('admin'), carController.create);
router.patch('/:id', restrictTo('admin'), carController.update);
router.delete('/:id', restrictTo('admin'), carController.remove);

module.exports = router;
