const { encode } = require('../utils/coordinateHash');

const mockLocations = [
    { name: 'Central Park', lat: 40.785091, lng: -73.968285 },
    { name: 'Times Square', lat: 40.758896, lng: -73.985130 },
    { name: 'Empire State Building', lat: 40.748441, lng: -73.985664 },
    { name: 'Statue of Liberty', lat: 40.689247, lng: -74.044502 },
    { name: 'Brooklyn Bridge', lat: 40.706086, lng: -73.996864 },
    { name: 'Wall Street', lat: 40.706013, lng: -74.008827 },
    { name: 'Grand Central Terminal', lat: 40.752726, lng: -73.977229 },
    { name: 'Chrysler Building', lat: 40.751622, lng: -73.975291 },
    { name: 'High Line', lat: 40.747993, lng: -74.004765 },
    { name: 'One World Trade Center', lat: 40.712743, lng: -74.013379 }
].map((loc, index) => ({
    _id: `mock_id_${index}`,
    name: loc.name,
    location: {
        type: 'Point',
        coordinates: [loc.lng, loc.lat]
    },
    geohash: encode(loc.lat, loc.lng)
}));

module.exports = mockLocations;
