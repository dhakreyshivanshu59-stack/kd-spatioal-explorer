# KD-Tree Spatial Query Handler

A high-performance location-based service backend that answers rectangle range and nearest-neighbor queries using an in-memory balanced KD-tree.

---

## Quick Summary

**What is this?**
This project is a high-speed engine for finding locations on a map. It's built for applications like ride-sharing, food delivery, or real-time gaming where you need to find the closest points in milliseconds.

**Key Features:**
- **Range Search**: Find all points inside a specific rectangle on the map.
- **Nearest Neighbors (KNN)**: Find the `k` closest locations to any point using the **Haversine formula** for real-world accuracy.
- **Blazing Fast**: Uses an **in-memory KD-Tree** index, making it significantly faster than standard database queries.
- **Self-Balancing**: Includes tools to rebuild and re-balance the spatial index automatically from MongoDB.

**[Read the Detailed Backend Overview](./backend/BACKEND_OVERVIEW.md)**

---

## Backend Role
The backend acts as the "Brain" of the application. Its primary responsibilities are:
1.  **Data Management**: Storing and retrieving geographical coordinates from MongoDB.
2.  **Indexing**: Building an in-memory **KD-Tree** for lightning-fast spatial queries.
3.  **API Services**: Serving spatial data (nearest neighbors, range searches) to the frontend via REST endpoints.
4.  **Performance Optimization**: Managing tree balancing and high-concurrency search logic.

---

Built with **Node.js**, **Express**, **MongoDB**, and **Unix-style coordinate hashing**...

- **Express REST API** – endpoints for spatial range & nearest-neighbor queries.
- **Pure Node.js KD-Tree** – custom implementation, built from MongoDB data, always balanced (median split).
- **MongoDB Geospatial Persistence** – `2dsphere` index as source of truth & fallback.
- **Shell Script Maintenance** – one-command tree rebuild / rebalance.
- **Git-Tracked Index Versions** – pre-commit hook automatically records index hash in `data/index-version.json`.
- **Coordinate Hashing Acceleration** – Geohash (Unix style) used for fast indexing and lookups.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **API Layer** | Express.js |
| **KD-Tree** | Node.js (custom classes) |
| **Database** | MongoDB + Mongoose (`2dsphere` index) |
| **Scripting** | Bash + Node scripts |
| **Versioning** | Git hooks |
| **Hashing** | Geohash (via `ngeohash`) |

---

## Prerequisites

- Node.js 18+
- MongoDB 5+ (local or Atlas)
- Git (for hook installation)

---

## Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <repo-url>
   cd project-root
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```env
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/spatialdb
   ```

4. **Initialize Database & Hooks**
   ```bash
   # Add sample data to MongoDB (Required for KD-tree to have points)
   npm run seed

   # Install spatial index versioning hooks
   node backend/scripts/setup-hooks.js
   ```

---

## Commands Reference

| Command | Description |
|---|---|
| `npm start` | Start the Express server and build the KD-tree. |
| `npm run dev` | Start the server in development mode (auto-restart with nodemon). |
| `npm run seed` | Seed the database with sample New York locations. |
| `npm run seed:india` | Seed the database with sample India locations. |
| `npm test` | Run the test suite. |

---

## Running the Server

To start the server and build the in-memory spatial index:
```bash
npm start
# OR for development (auto-restarts on file changes)
npm run dev
```

On startup, the system will:
1. Connect to MongoDB using `MONGODB_URI`.
2. Fetch all location documents.
3. Build a balanced KD-tree for fast spatial queries.
4. Listen for API requests on the configured `PORT`.

---

## Sequence of Operation

1.  **Startup Phase**:
    - `server.js` starts and connects to MongoDB.
    - `kdTreeService` builds the tree by fetching all points.
    - `KDTree.js` organizes points into a balanced 2D tree in memory.
2.  **Request Phase**:
    - User searches on the frontend.
    - `spatialRoutes.js` receives the request and passes it to the controller.
3.  **Processing Phase**:
    - `kdTreeService.js` executes the search logic in `KDTree.js`.
    - The algorithm traverses the tree to find optimal results in milliseconds.
4.  **Response Phase**:
    - Results are returned to the user as JSON.

---

## API Usage

### 1. Rectangle (Range) Query
Find all points inside a bounding box.
`GET /api/spatial/range?minLng=-73.99&minLat=40.74&maxLng=-73.95&maxLat=40.78`

### 2. K-Nearest Neighbors
Find the `k` closest points to a given location.
`GET /api/spatial/nearest?lng=-73.985&lat=40.748&limit=5`

### 3. Rebuild Tree
Trigger a manual rebuild and rebalance.
`POST /api/spatial/rebuild`

---

## Maintenance Scripts

| Command | Action |
|---|---|
| `./backend/scripts/balance-tree.sh` | Trigger a tree rebalance via API. |
| `./backend/scripts/update-index.sh` | Compute index hash and update `data/index-version.json`. |

> [!TIP]
> **Git Tracking**: The pre-commit hook automatically runs `./backend/scripts/update-index.sh` to ensure every commit is linked to a specific spatial index state.

---

### Backend Source (`backend/src/`)
| File | Role |
| :--- | :--- |
| `server.js` | **Entry Point**: Initializes DB and starts the server. |
| `app.js` | **App Config**: Sets up middleware and routes. |
| `controllers/` | **Request Handlers**: Processes incoming API requests. |
| `services/` | **Logic Bridge**: Connects controllers to the tree algorithm. |
| `kdtree/` | **Algorithm Core**: Implementation of the KD-Tree logic. |
| `models/` | **Data Schema**: Defines MongoDB point structure. |
| `routes/` | **API Routing**: Maps endpoints to handlers. |
| `utils/` | **Utilities**: Geohash and coordinate helpers. |

### Global Scripts (`scripts/`)
| File | Role |
| :--- | :--- |
| `check_db.js` | **Database Check**: Verifies MongoDB connectivity and document count. |
| `check_backend.js` | **Audit**: Performs a full syntax and structural check of the backend. |
| `verify_backend.js` | **Verification**: Runs integration tests for the tree and database. |
| `stress_test.js` | **Benchmark**: Randomized query performance tests. |
| `compare_metrics.js` | **Analysis**: Performance comparison vs native Mongo queries. |

### Documentation (`docs/`)
| File | Role |
| :--- | :--- |
| `ARCHITECTURE.md` | **Design**: KD-tree logic and system architecture. |
| `PROJECT_DOCUMENTATION.md` | **Manual**: Full API reference and manual. |
| `project_showcase.md` | **Showcase**: Key features and visual examples. |

---

## Frontend

The frontend is a modern web interface to visualize and test spatial queries, powered by Leaflet and Vite.

- `frontend/index.html`: Main HTML page.
- `frontend/script.js`: Map interactions and API integration.
- `frontend/style.css`: Styling.

### Running the Frontend

#### Option 1: Modern Dev Server (Recommended)
This provides hot-reloading and automatic API proxying.
```bash
cd frontend
npm install
npm run dev
```

#### Option 2: via Backend (Production Style)
Start the backend, and the frontend will be served automatically.
```bash
cd backend
npm run dev
# Then open http://localhost:3000 in your browser
```

---

## Testing

Run the test suite to verify the functionality:

```bash
npm test
```

Tests include unit tests for the KDTree class and integration tests for the API.

---

## Deployment

1. Set up MongoDB database.
2. Configure environment variables in .env.
3. Run npm install
4. Run npm run seed to populate data.
5. Run npm start to start the server.

For production, consider using PM2 or Docker.

---

## Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Add tests for new features
4. Ensure all tests pass
5. Submit a pull request

---

## License

MIT
