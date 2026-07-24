const Flight = require('../models/Flight');

// GET /api/flights
exports.getAll = async (req, res) => {
  try {
    const { to, from, stops } = req.query;
    const filter = {};
    if (to) filter.to = new RegExp(to, 'i');
    if (from) filter.from = new RegExp(from, 'i');
    if (stops) filter.stops = stops;

    const flights = await Flight.find(filter).select('-__v');
    res.json(flights);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/flights/:id
exports.getOne = async (req, res) => {
  try {
    const flight = await Flight.findById(req.params.id).select('-__v');
    if (!flight) return res.status(404).json({ message: 'Flight not found' });
    res.json(flight);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/flights
exports.create = async (req, res) => {
  try {
    const flight = await Flight.create(req.body);
    res.status(201).json(flight);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// PATCH /api/flights/:id
exports.update = async (req, res) => {
  try {
    const flight = await Flight.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).select('-__v');
    if (!flight) return res.status(404).json({ message: 'Flight not found' });
    res.json(flight);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// DELETE /api/flights/:id
exports.remove = async (req, res) => {
  try {
    const flight = await Flight.findByIdAndDelete(req.params.id);
    if (!flight) return res.status(404).json({ message: 'Flight not found' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
