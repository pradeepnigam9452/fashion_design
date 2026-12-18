const dotenv = require('dotenv');
const connectDB = require('../config/db');
const seedDatabase = require('./seedData');

dotenv.config();

const run = async () => {
  try {
    await connectDB();
    const summary = await seedDatabase({ clearExisting: true });
    console.log('MAISON Database Seeded Successfully:', summary);
    process.exit(0);
  } catch (error) {
    console.error('Seed Error:', error);
    process.exit(1);
  }
};

run();
