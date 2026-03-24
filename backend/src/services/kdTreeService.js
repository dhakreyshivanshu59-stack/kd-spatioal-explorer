const Location = require('../models/Location');
const KDTree = require('../kdtree/KDTree');
const mockLocations = require('./mockLocations');

class KDTreeService {
    constructor() {
        this.tree = null;
    }

    /**
     * Rebuilds the KD-tree from MongoDB data.
     * This ensures the tree is balanced and up-to-date.
     */
    async rebuild() {
        console.log('Rebuilding KD-Tree...');
        let locations = [];
        try {
            locations = await Location.find({});
            if (locations.length === 0) {
                console.log('No locations found in database, using mock data.');
                locations = mockLocations;
            }
        } catch (error) {
            console.warn('Could not fetch from MongoDB, using mock data as fallback.', error.message);
            locations = mockLocations;
        }
        const points = locations.map(loc => ({
            id: loc._id,
            name: loc.name,
            coordinates: loc.location.coordinates,
            geohash: loc.geohash
        }));

        this.tree = new KDTree(points);
        console.log(`KD-Tree rebuilt with ${points.length} nodes.`);
        return points.length;
    }

    rangeSearch(minLng, minLat, maxLng, maxLat) {
        if (!this.tree) return [];
        return this.tree.rangeSearch([minLng, minLat, maxLng, maxLat]);
    }

    nearestNeighbor(lng, lat, k) {
        if (!this.tree) return [];
        return this.tree.nearestNeighbor([lng, lat], k);
    }

    getAll() {
        if (!this.tree) return [];
        return this.tree.getAllPoints();
    }
}

// Singleton instance
module.exports = new KDTreeService();
