// Server entry point for the KD-Tree Spatial Explorer
require('dotenv').config();
require('./models/spatialPoint');
require('./models/Location');
require('./models/KDNode');
require('./models/Query');
require('./models/QueryResult');
const mongoose = require('mongoose');
const app = require('./app');
const kdTreeService = require('./services/kdTreeService');

const port = process.env.PORT || 3000;
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/spatialdb';

mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 2000 })
    .then(() => {
        console.log('Connected to MongoDB');
    })
    .catch(err => {
        console.warn('MongoDB connection warning:', err.message);
        console.info('Server will start using mock/in-memory data fallback.');
    })
    .finally(async () => {
        // Build initial tree on startup (from DB or mock fallback)
        await kdTreeService.rebuild();

        app.listen(port, () => {
            console.log(`Server is running on port ${port}`);
        });
    });
