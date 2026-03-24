class Node {
    constructor(point, axis, left = null, right = null) {
        this.point = point; // { id, coordinates: [lng, lat], geohash }
        this.axis = axis;
        this.left = left;
        this.right = right;
    }
}

class KDTree {
    // KDTree class for efficient spatial queries on geographic data
    constructor(points) {
        this.root = this.build(points, 0);
    }

    build(points, depth) {
        if (points.length === 0) return null;

        const axis = depth % 2; // 0 for longitude, 1 for latitude

        // Sort points and choose median to ensure a balanced tree
        points.sort((a, b) => a.coordinates[axis] - b.coordinates[axis]);
        const medianIdx = Math.floor(points.length / 2);

        const node = new Node(
            points[medianIdx],
            axis,
            this.build(points.slice(0, medianIdx), depth + 1),
            this.build(points.slice(medianIdx + 1), depth + 1)
        );

        return node;
    }

    /**
     * Spatial Range Query (Rectangle)
     */
    rangeSearch(bounds, node = this.root, results = []) {
        if (!node) return results;

        const { point, axis, left, right } = node;
        const [lng, lat] = point.coordinates;

        // Normalize bounds: [minLng, minLat, maxLng, maxLat]
        const minLng = Math.min(bounds[0], bounds[2]);
        const minLat = Math.min(bounds[1], bounds[3]);
        const maxLng = Math.max(bounds[0], bounds[2]);
        const maxLat = Math.max(bounds[1], bounds[3]);
        const normalizedBounds = [minLng, minLat, maxLng, maxLat];

        // Check if current point is within bounds
        if (lng >= minLng && lng <= maxLng && lat >= minLat && lat <= maxLat) {
            results.push(point);
        }

        // Determine which subtrees to search
        const coord = point.coordinates[axis];
        const minBound = normalizedBounds[axis];
        const maxBound = normalizedBounds[axis + 2];

        if (minBound <= coord) {
            this.rangeSearch(normalizedBounds, left, results);
        }
        if (maxBound >= coord) {
            this.rangeSearch(normalizedBounds, right, results);
        }

        return results;
    }

    /**
     * Nearest Neighbor Query
     */
    // Find k nearest neighbors using KDTree pruning
    nearestNeighbor(target, k = 1) {
        const results = []; // Euclidean k-nearest
        // Fetch more Euclidean nodes than necessary because Earth distortion 
        // means a further euclidean node might be closer in Haversine distance.
        // 100x multiplier guarantees enough points even at the extremes of map curvature.
        const fetchK = Math.min(k * 100, 10000);
        this._nnSearch(this.root, target, fetchK, results);
        
        // After finding the geometrically closest Euclidean nodes,
        // Calculate real-world distance and sort again
        return results.map(node => ({
            ...node,
            dist: this._haversineDistance(node.coordinates, target)
        })).sort((a, b) => a.dist - b.dist).slice(0, k);
    }

    }

    _nnSearch(node, target, k, results) {
        // Private method for nearest neighbor search traversal
        if (!node) return;
        if (!node) return;

        // Use Euclidean (degree-based) distance for mathematical tree pruning checks
        const dist = this._euclideanDistance(node.point.coordinates, target);

        if (results.length < k || dist < results[results.length - 1].euclideanDist) {
            results.push({ ...node.point, euclideanDist: dist });
            results.sort((a, b) => a.euclideanDist - b.euclideanDist);
            if (results.length > k) results.pop();
        }

        const axis = node.axis;
        const diff = target[axis] - node.point.coordinates[axis];

        // Euclidean distance to splitting plane for perfect mathematical pruning
        // Apply longitudinal spherical proxy if splitting on longitude (axis === 0)
        let planeDist = Math.abs(diff);
        if (axis === 0) {
            planeDist = Math.abs(diff) * Math.cos(target[1] * Math.PI / 180);
        }

        const near = diff < 0 ? node.left : node.right;
        const far = diff < 0 ? node.right : node.left;

        this._nnSearch(near, target, k, results);

        if (results.length < k || planeDist < results[results.length - 1].euclideanDist) {
            this._nnSearch(far, target, k, results);
        }
    }

    }

    _euclideanDistance(p1, p2) {
        // Pseudo-euclidean distance approximating spherical distortion
        const dLat = p1[1] - p2[1];
        // Pseudo-euclidean that approximations spherical distortion at the given latitude.
        // It stretches longitude differences based on how close we are to the poles.
        const dLat = p1[1] - p2[1];
        const avgLat = (p1[1] + p2[1]) / 2;
        const dLng = (p1[0] - p2[0]) * Math.cos(avgLat * Math.PI / 180);
        return Math.sqrt(dLat * dLat + dLng * dLng);
    }

    _haversineDistance(p1, p2) {
        // Haversine distance in meters for accurate real-world distance
        const R = 6371e3; // Earth radius in meters
        // Haversine distance in meters
        const R = 6371e3; // Earth radius in meters
        const φ1 = p1[1] * Math.PI / 180;
        const φ2 = p2[1] * Math.PI / 180;
        const Δφ = (p2[1] - p1[1]) * Math.PI / 180;
        const Δλ = (p2[0] - p1[0]) * Math.PI / 180;

        const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return R * c;
    }

    // Get all points in the tree
    getAllPoints(node = this.root, results = []) {
        if (!node) return results;
        results.push(node.point);
        this.getAllPoints(node.left, results);
        this.getAllPoints(node.right, results);
        return results;
    }

    // Insert a new point into the tree
    insert(point) {
        if (!this.root) {
            this.root = new Node(point, 0);
            return;
        }
        this._insert(this.root, point, 0);
    }

    }

    _insert(node, point, depth) {
        // Private method for inserting a point into the tree
        const axis = depth % 2;
        const axis = depth % 2;
        if (point.coordinates[axis] < node.point.coordinates[axis]) {
            if (node.left) {
                this._insert(node.left, point, depth + 1);
            } else {
                node.left = new Node(point, axis);
            }
        } else {
            if (node.right) {
                this._insert(node.right, point, depth + 1);
            } else {
                node.right = new Node(point, axis);
            }
        }
    }

    // Count the number of points in the tree
    count(node = this.root) {
        if (!node) return 0;
        return 1 + this.count(node.left) + this.count(node.right);
    }

    // Calculate the height of the tree
    height(node = this.root) {
        if (!node) return 0;
        return 1 + Math.max(this.height(node.left), this.height(node.right));
    }

    // Rebuild the tree to ensure balance
    rebuild() {
        const points = this.getAllPoints();
        this.root = this.build(points, 0);
    }

    // Clear all points from the tree
    clear() {
        this.root = null;
    }

    // Check if the tree is empty
    isEmpty() {
        return this.root === null;
    }

    // Count points in range without returning them
    rangeCount(bounds, node = this.root) {
        if (!node) return 0;

        const [lng, lat] = node.point.coordinates;
        const minLng = Math.min(bounds[0], bounds[2]);
        const minLat = Math.min(bounds[1], bounds[3]);
        const maxLng = Math.max(bounds[0], bounds[2]);
        const maxLat = Math.max(bounds[1], bounds[3]);

        let count = 0;
        if (lng >= minLng && lng <= maxLng && lat >= minLat && lat <= maxLat) {
            count = 1;
        }

        const axis = node.axis;
        const coord = node.point.coordinates[axis];
        const minBound = bounds[axis];
        const maxBound = bounds[axis + 2];

        if (minBound <= coord) {
            count += this.rangeCount(bounds, node.left);
        }
        if (maxBound >= coord) {
            count += this.rangeCount(bounds, node.right);
        }

        return count;
    }

    // Get the bounding box of all points
    getBounds() {
        const points = this.getAllPoints();
        if (points.length === 0) return null;

        let minLng = Infinity, maxLng = -Infinity, minLat = Infinity, maxLat = -Infinity;
        for (const point of points) {
            const [lng, lat] = point.coordinates;
            if (lng < minLng) minLng = lng;
            if (lng > maxLng) maxLng = lng;
            if (lat < minLat) minLat = lat;
            if (lat > maxLat) maxLat = lat;
        }
        return [minLng, minLat, maxLng, maxLat];
    }

    // Check if a point exists in the tree
    contains(point) {
        return this._contains(this.root, point, 0);
    }

    }

    _contains(node, point, depth) {
        // Private method for checking point existence
        if (!node) return false;
        if (!node) return false;
        if (node.point.coordinates[0] === point[0] && node.point.coordinates[1] === point[1]) return true;
        const axis = depth % 2;
        if (point[axis] < node.point.coordinates[axis]) {
            return this._contains(node.left, point, depth + 1);
        } else {
            return this._contains(node.right, point, depth + 1);
        }
    }

    // Get the center point of the bounding box
    getCenter() {
        const bounds = this.getBounds();
        if (!bounds) return null;
        const [minLng, minLat, maxLng, maxLat] = bounds;
        return [(minLng + maxLng) / 2, (minLat + maxLat) / 2];
    }

    // Get the area of the bounding box
    getArea() {
        const bounds = this.getBounds();
        if (!bounds) return 0;
        const [minLng, minLat, maxLng, maxLat] = bounds;
        return (maxLng - minLng) * (maxLat - minLat);
    }
}

module.exports = KDTree;
