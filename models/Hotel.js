const mongoose = require('mongoose');

const hotelSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Hotel name is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      trim: true,
    },
    amenities: {
      type: [String],
      default: [],
    },
    price: {
      type: Number,
      required: [true, 'Price per night is required'],
      min: 0,
    },
    roomsAvailable: {
      type: Number,
      default: 20,
      min: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Hotel', hotelSchema);
