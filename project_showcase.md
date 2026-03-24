<style>
body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 13px; color: #1a1a2e; line-height: 1.7; }
h1 { font-size: 2.2em; color: #4f46e5; border-bottom: 3px solid #4f46e5; padding-bottom: 10px; }
h2 { font-size: 1.4em; color: #4f46e5; border-left: 5px solid #4f46e5; padding-left: 12px; margin-top: 32px; }
h3 { font-size: 1.1em; color: #7c3aed; margin-top: 20px; }
pre { background: #1e1e2e; color: #cdd6f4; padding: 16px; border-radius: 8px; font-size: 11.5px; overflow-x: auto; border-left: 4px solid #4f46e5; }
code { font-family: 'Consolas', 'Courier New', monospace; }
table { width: 100%; border-collapse: collapse; margin: 16px 0; }
th { background: #4f46e5; color: white; padding: 10px 14px; text-align: left; }
td { padding: 8px 14px; border-bottom: 1px solid #e2e8f0; }
tr:nth-child(even) { background: #f8fafc; }
.badge { display: inline-block; background: #4f46e5; color: white; border-radius: 4px; padding: 2px 8px; font-size: 11px; margin: 2px; }
blockquote { border-left: 4px solid #a5b4fc; background: #eef2ff; padding: 12px 16px; border-radius: 0 8px 8px 0; margin: 16px 0; color: #3730a3; }
hr { border: none; border-top: 2px solid #e2e8f0; margin: 32px 0; }
</style>

# 🌍 KD-Tree Spatial Explorer

> A high-performance, full-stack spatial query system built on a custom KD-Tree algorithm, with an interactive map-based visualizer.

**Tech Stack:**
<span class="badge">Node.js</span>
<span class="badge">Express.js</span>
<span class="badge">MongoDB</span>
<span class="badge">KD-Tree Algorithm</span>
<span class="badge">Leaflet.js</span>
<span class="badge">Geohash</span>
<span class="badge">Jest</span>

---

## 📂 Project Structure

```
project-root/
│
├── 📄 .env                         # Environment variables (PORT, MONGODB_URI)
├── 📄 package.json                 # Project metadata and npm scripts
├── 📄 check_db.js                  # Database diagnostic tool
├── 📄 test_api.js                  # Live API endpoint tests
├── 📄 stress_test_v2.js            # KD-Tree algorithm stress tests
├── 📄 compare_metrics.js           # Euclidean vs Haversine distance comparison
│
├── 📁 src/                         # ── BACKEND SOURCE ──────────────────────
│   ├── 📄 server.js                # App entry point — connects DB & starts server
│   ├── 📄 app.js                   # Express app setup (middleware, routes, static)
│   │
│   ├── 📁 kdtree/
│   │   └── 📄 KDTree.js            # ★ CORE — Custom KD-Tree implementation
│   │
│   ├── 📁 models/
│   │   └── 📄 Location.js          # Mongoose schema (name, GeoJSON coords, geohash)
│   │
│   ├── 📁 services/
│   │   ├── 📄 kdTreeService.js     # Singleton service — wraps KD-Tree for the API
│   │   └── 📄 mockLocations.js     # Fallback data (10 NYC landmarks)
│   │
│   ├── 📁 controllers/
│   │   └── 📄 spatialController.js # HTTP handlers for spatial queries
│   │
│   ├── 📁 routes/
│   │   └── 📄 spatialRoutes.js     # Route definitions (/nearest, /range, /all, /rebuild)
│   │
│   └── 📁 utils/
│       └── 📄 coordinateHash.js    # Geohash encode/decode utility
│
├── 📁 scripts/                     # ── DATABASE SCRIPTS ────────────────────
│   ├── 📄 seed.js                  # Seeds NYC landmarks into MongoDB
│   ├── 📄 seed_india.js            # Seeds 25 Indian landmarks into MongoDB
│   └── 📄 setup-hooks.js           # Installs Git pre-commit hook for index updates
│
├── 📁 frontend/                    # ── FRONTEND ────────────────────────────
│   ├── 📄 index.html               # Main HTML — sidebar + Leaflet map shell
│   ├── 📄 script.js                # All UI logic — fetching, map rendering, events
│   └── 📄 style.css                # Dark glassmorphism theme with animations
│
├── 📁 data/
│   └── 📄 index-version.json       # Spatial index version metadata
│
└── 📄 test_kd.test.js              # Jest unit tests for KD-Tree correctness
```

---

## 🔑 Core Algorithm — `src/kdtree/KDTree.js`

The heart of the project. A hand-coded KD-Tree that supports:
- **Nearest Neighbor (k-NN)**: Euclidean tree search + Haversine re-sort for geographic accuracy
- **Range Query**: Rectangle bounding-box search with bounds normalization

```javascript
class KDTree {
    constructor(points) {
        this.root = this.build(points, 0);
    }

    // Recursively build a balanced tree using median splits
    build(points, depth) {
        if (points.length === 0) return null;
        const axis = depth % 2; // 0 = longitude, 1 = latitude
        points.sort((a, b) => a.coordinates[axis] - b.coordinates[axis]);
        const medianIdx = Math.floor(points.length / 2);
        return new Node(
            points[medianIdx], axis,
            this.build(points.slice(0, medianIdx), depth + 1),
            this.build(points.slice(medianIdx + 1), depth + 1)
        );
    }

    // k-Nearest Neighbor: Euclidean pruning + Haversine final sort
    nearestNeighbor(target, k = 1) {
        const results = [];
        const fetchK = Math.min(k * 100, 10000); // Over-fetch for distortion safety
        this._nnSearch(this.root, target, fetchK, results);
        return results
            .map(node => ({ ...node, dist: this._haversineDistance(node.coordinates, target) }))
            .sort((a, b) => a.dist - b.dist)
            .slice(0, k);
    }

    // Range Query: rectangle bounding-box with auto-normalization
    rangeSearch(bounds, node = this.root, results = []) {
        if (!node) return results;
        const [lng, lat] = node.point.coordinates;
        const minLng = Math.min(bounds[0], bounds[2]);
        const minLat = Math.min(bounds[1], bounds[3]);
        const maxLng = Math.max(bounds[0], bounds[2]);
        const maxLat = Math.max(bounds[1], bounds[3]);
        if (lng >= minLng && lng <= maxLng && lat >= minLat && lat <= maxLat)
            results.push(node.point);
        // Prune branches that cannot contain results
        const coord = node.point.coordinates[node.axis];
        if ([minLng, minLat][node.axis] <= coord)
            this.rangeSearch(bounds, node.left, results);
        if ([maxLng, maxLat][node.axis] >= coord)
            this.rangeSearch(bounds, node.right, results);
        return results;
    }
}
```

---

## 🚀 Server Entry Point — `src/server.js`

```javascript
require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');
const kdTreeService = require('./services/kdTreeService');

const port = process.env.PORT || 3000;
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/spatialdb';

mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 2000 })
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => {
        console.warn('MongoDB unavailable:', err.message);
        console.info('Server will start using in-memory mock data fallback.');
    })
    .finally(async () => {
        await kdTreeService.rebuild(); // Build tree from DB or mock data
        app.listen(port, () => console.log(`Server running on port ${port}`));
    });
```

---

## 🌐 REST API Endpoints — `src/routes/spatialRoutes.js`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/spatial/all` | Returns all loaded points |
| `GET` | `/api/spatial/nearest?lng=&lat=&limit=5` | k-Nearest Neighbor query |
| `GET` | `/api/spatial/range?minLng=&minLat=&maxLng=&maxLat=` | Rectangle range query |
| `POST` | `/api/spatial/rebuild` | Rebuilds KD-Tree from MongoDB |

---

## 🗺️ Frontend — `frontend/script.js` (key sections)

The frontend uses **Leaflet.js** with a dark CARTO tile layer. It communicates with the backend via `fetch()` and renders results as animated map markers.

```javascript
// Fetch and display all points on load
async function fetchLocations() {
    const response = await fetch('/api/spatial/all');
    const data = await response.json();
    clearMarkers();
    data.results.forEach(loc => addMarker(loc));
    document.getElementById('total-count').textContent = data.count.toLocaleString();
}

// Nearest neighbor — triggered by clicking the map for coordinates
document.getElementById('run-nearest').addEventListener('click', async () => {
    const lng = document.getElementById('targetLng').value;
    const lat = document.getElementById('targetLat').value;
    const limit = document.getElementById('limit').value;
    const response = await fetch(`/api/spatial/nearest?lng=${lng}&lat=${lat}&limit=${limit}`);
    const data = await response.json();
    clearMarkers();
    data.results.forEach(loc => addMarker(loc, true)); // `true` highlights matches
});
```

---

## 🧪 Tests — `test_kd.test.js`

Unit tests verify the KD-Tree finds the exact same neighbors as a brute-force linear search.

```javascript
describe('KDTree Spatial Queries', () => {
    const points = [
        { id: 1, coordinates: [10, 10], name: 'A' },
        { id: 2, coordinates: [20, 20], name: 'B' },
        // ...
    ];
    const tree = new KDTree(points);

    // Test 5 different target points against linear search ground truth
    targets.forEach(target => {
        it(`should find nearest neighbor for target [${target}]`, () => {
            const expected = linearSearch(target, 1);
            const actual = tree.nearestNeighbor(target, 1);
            expect(actual[0].id).toBe(expected[0].id); // Must match exactly
        });
    });
});
```

**Result: 6/6 tests pass ✅**

---

## 🗃️ Database Model — `src/models/Location.js`

```javascript
const locationSchema = new mongoose.Schema({
    name:     { type: String, required: true, trim: true },
    location: {
        type:        { type: String, enum: ['Point'], required: true },
        coordinates: { type: [Number], required: true } // [longitude, latitude]
    },
    geohash: { type: String, required: true }
}, { timestamps: true });

locationSchema.index({ location: '2dsphere' }); // MongoDB geospatial index
locationSchema.index({ geohash: 1 });           // Geohash lookup index
```

---

## ▶️ How to Run

```bash
# 1 — Install dependencies
npm install

# 2 — Start the server (works with or without MongoDB)
npm start

# 3 — Open in browser
# http://localhost:3000

# 4 — Seed database (optional, requires MongoDB)
npm run seed         # NYC landmarks
npm run seed:india   # Indian landmarks

# 5 — Run unit tests
npm test
```

---

*KD-Tree Spatial Explorer — Built with Node.js, Express, MongoDB & custom spatial algorithms*
