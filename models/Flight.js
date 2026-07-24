const mongoose = require('mongoose');

const flightSchema = new mongoose.Schema(
  {
    from: {
      type: String,
      required: [true, 'Origin is required'],
      trim: true,
    },
    to: {
      type: String,
      required: [true, 'Destination is required'],
      trim: true,
    },
    airline: {
      type: String,
      required: [true, 'Airline is required'],
      trim: true,
    },
    departure: {
      type: String,
      required: [true, 'Departure time is required'],
    },
    arrival: {
      type: String,
      required: [true, 'Arrival time is required'],
    },
    duration: {
      type: String,
      required: [true, 'Duration is required'],
    },
    stops: {
      type: String,
      enum: ['Non-stop', '1 stop', '2+ stops'],
      default: 'Non-stop',
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0,
    },
    seatsAvailable: {
      type: Number,
      default: 100,
      min: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Flight', flightSchema);
