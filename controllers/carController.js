const Car = require('../models/Car');

// GET /api/cars
exports.getAll = async (req, res) => {
  try {
    const { city, country, category, transmission } = req.query;
    const filter = {};
    if (city) filter.city = new RegExp(city, 'i');
    if (country) filter.country = new RegExp(country, 'i');
    if (category) filter.category = category;
    if (transmission) filter.transmission = transmission;

    const cars = await Car.find(filter).select('-__v');
    res.json(cars);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/cars/:id
exports.getOne = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id).select('-__v');
    if (!car) return res.status(404).json({ message: 'Car not found' });
    res.json(car);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/cars
exports.create = async (req, res) => {
  try {
    const car = await Car.create(req.body);
    res.status(201).json(car);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// PATCH /api/cars/:id
exports.update = async (req, res) => {
  try {
    const car = await Car.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).select('-__v');
    if (!car) return res.status(404).json({ message: 'Car not found' });
    res.json(car);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// DELETE /api/cars/:id
exports.remove = async (req, res) => {
  try {
    const car = await Car.findByIdAndDelete(req.params.id);
    if (!car) return res.status(404).json({ message: 'Car not found' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
