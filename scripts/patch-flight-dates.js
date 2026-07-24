/**
 *
 * Usage (from mariachi-server/):
 *   node scripts/patch-flight-dates.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Flight   = require('../models/Flight');

// Spread flights across the next ~3 months, one per 5–7 days
// Each flight gets a realistic travel duration derived from its existing `duration` field.
function parseDurationMinutes(str) {
  if (!str) return 600;
  const h = str.match(/(\d+)h/);
  const m = str.match(/(\d+)m/);
  return (h ? parseInt(h[1]) * 60 : 0) + (m ? parseInt(m[1]) : 0);
}

function toISO(date) {
  return date.toISOString();
}

async function main() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  const flights = await Flight.find().sort('createdAt');
  if (!flights.length) { console.log('No flights found.'); process.exit(0); }

  // Base: tomorrow at midnight UTC
  const base = new Date();
  base.setUTCHours(0, 0, 0, 0);
  base.setUTCDate(base.getUTCDate() + 1);

  // Departure hours to cycle through so cards show variety
  const depHours = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17];
  const depMins  = [0, 15, 30, 45];

  for (let i = 0; i < flights.length; i++) {
    const f = flights[i];
2
    // Space each flight ~6 days apart
    const depDate = new Date(base);
    depDate.setUTCDate(depDate.getUTCDate() + i * 6);
    depDate.setUTCHours(depHours[i % depHours.length], depMins[i % depMins.length], 0, 0);

    const durationMin = parseDurationMinutes(f.duration);
    const arrDate = new Date(depDate.getTime() + durationMin * 60 * 1000);

    await Flight.findByIdAndUpdate(f._id, {
      departure: toISO(depDate),
      arrival:   toISO(arrDate),
    });

    console.log(
      `  ${f.from} → ${f.to}  |  dep: ${depDate.toUTCString()}  |  arr: ${arrDate.toUTCString()}`
    );
  }

  console.log(`\n✓ Patched ${flights.length} flights.`);
  await mongoose.disconnect();
}

main().catch((err) => { console.error(err); process.exit(1); });
