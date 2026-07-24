const Hotel = require('../models/Hotel');

// GET /api/hotels
exports.getAll = async (req, res) => {
  try {
    const { city, country } = req.query;
    const filter = {};
    if (city) filter.city = new RegExp(city, 'i');
    if (country) filter.country = new RegExp(country, 'i');

    const hotels = await Hotel.find(filter).select('-__v');
    res.json(hotels);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/hotels/:id
exports.getOne = async (req, res) => {
  try {
    const hotel = await Hotel.findById(req.params.id).select('-__v');
    if (!hotel) return res.status(404).json({ message: 'Hotel not found' });
    res.json(hotel);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/hotels
exports.create = async (req, res) => {
  try {
    const hotel = await Hotel.create(req.body);
    res.status(201).json(hotel);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// PATCH /api/hotels/:id
exports.update = async (req, res) => {
  try {
    const hotel = await Hotel.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).select('-__v');
    if (!hotel) return res.status(404).json({ message: 'Hotel not found' });
    res.json(hotel);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// DELETE /api/hotels/:id
exports.remove = async (req, res) => {
  try {
    const hotel = await Hotel.findByIdAndDelete(req.params.id);
    if (!hotel) return res.status(404).json({ message: 'Hotel not found' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
