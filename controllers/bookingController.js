const Booking = require('../models/Booking');
const Flight  = require('../models/Flight');

// GET /api/bookings  (admin: all bookings)
exports.getAll = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('user', 'name email')
      .populate('flight')
      .populate('hotel')
      .populate('car')
      .select('-__v');
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/bookings/mine  (authenticated user: own bookings)
exports.getMine = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('flight')
      .populate('hotel')
      .populate('car')
      .select('-__v')
      .sort('-createdAt');
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/bookings/:id
exports.getOne = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('user', 'name email')
      .populate('flight')
      .populate('hotel')
      .populate('car')
      .select('-__v');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/bookings
exports.create = async (req, res) => {
  try {
    const data = { ...req.body, user: req.user._id };
    if (!data.flight) delete data.flight;
    if (!data.hotel)  delete data.hotel;

    // ── Flight seat check & decrement ───────────────────────────
    if (data.type === 'flight' && data.flight) {
      const passengers = Math.max(1, parseInt(data.passengers, 10) || 1);
      data.passengers = passengers;

      // Atomically decrement only if enough seats remain
      const updated = await Flight.findOneAndUpdate(
        { _id: data.flight, seatsAvailable: { $gte: passengers } },
        { $inc: { seatsAvailable: -passengers } },
        { new: true }
      );

      if (!updated) {
        // Either flight not found or not enough seats
        const flight = await Flight.findById(data.flight).select('seatsAvailable');
        if (!flight) return res.status(404).json({ message: 'Flight not found.' });
        return res.status(409).json({
          message: `Not enough seats. Only ${flight.seatsAvailable} seat(s) available.`,
          seatsAvailable: flight.seatsAvailable,
        });
      }
    }

    const booking = await Booking.create(data);
    res.status(201).json(booking);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// PATCH /api/bookings/:id
exports.update = async (req, res) => {
  try {
    const booking = await Booking.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).select('-__v');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json(booking);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// DELETE /api/bookings/:id
exports.remove = async (req, res) => {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    // Restore seats when a flight booking is cancelled
    if (booking.type === 'flight' && booking.flight) {
      const passengers = booking.passengers || 1;
      await Flight.findByIdAndUpdate(booking.flight, { $inc: { seatsAvailable: passengers } });
    }

    res.status(204).send();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
