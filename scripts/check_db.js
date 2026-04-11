require('dotenv').config();
const mongoose = require('mongoose');
const Location = require('../backend/src/models/Location');

async function checkData() {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/spatialdb';
    try {
        await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
        console.log('Connected to MongoDB');

        const count = await Location.countDocuments();
        console.log('Total documents:', count);

        if (count > 0) {
            const sample = await Location.findOne();
            console.log('Sample Document:', JSON.stringify(sample, null, 2));
        }
    } catch (error) {
        console.error('Database check failed:', error.message);
        console.info('Make sure MongoDB is running on the configured URI.');
    } finally {
        await mongoose.disconnect();
    }
}

checkData();                           
