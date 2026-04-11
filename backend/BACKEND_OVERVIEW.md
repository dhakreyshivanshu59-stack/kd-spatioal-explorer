# Backend Overview: Structure, Role & Tools

This document provides a detailed breakdown of the backend components, their roles, the sequence of operations, and the tools used in the **KD-Tree Spatial Explorer** project.

---

## Backend Role
The backend acts as the "Brain" of the application. Its primary responsibilities are:
1.  **Data Management**: Storing and retrieving geographical coordinates from MongoDB.
2.  **Indexing**: Building an in-memory **KD-Tree** for lightning-fast spatial queries.
3.  **API Services**: Serving spatial data (nearest neighbors, range searches) to the frontend via REST endpoints.
4.  **Performance Optimization**: Managing tree balancing and high-concurrency search logic.

---

## File Breakdown & Roles

### Core Source (`src/`)
| File/Directory | Role |
| :--- | :--- |
| `server.js` | **Entry Point**: Initializes database connection and starts the Express server. |
| `app.js` | **Middleware Configuration**: Configures Express, routes, and error handling. |
| `controllers/spatialController.js` | **Request Handler**: Processes incoming API requests and sends responses. |
| `services/kdTreeService.js` | **Logic Manager**: Acts as a bridge between the controller and the KD-Tree algorithm. |
| `services/mockLocations.js` | **Mock Data**: Provides fallback/sample location data for local testing. |
| `kdtree/KDTree.js` | **Algorithm Core**: Contains the implementation of the KD-Tree building and search logic. |
| `models/spatialPoint.js` | **Point Schema**: Defines the MongoDB structure for raw spatial points (X, Y, Z). |
| `models/Location.js` | **GeoJSON Schema**: Defines the MongoDB structure for GeoJSON points with geohashing. |
| `models/KDNode.js` | **Tree Persistence**: Schema for storing KD-Tree nodes and structure in MongoDB. |
| `models/Query.js` | **Query Audit**: Logs spatial query metadata (filters, execution time, etc.). |
| `models/QueryResult.js` | **Result Audit**: Stores the results of processed spatial queries for historical tracking. |
| `routes/spatialRoutes.js` | **API Routing**: Map endpoints (e.g., `/api/spatial/nearest`) to controller functions. |
| `utils/coordinateHash.js` | **Utility**: Helper for hashing coordinates or managing spatial IDs. |

### Scripts & Maintenance (`scripts/`)
| File/Directory | Role |
| :--- | :--- |
| `seed.js` / `seed_india.js` | **Data Seeding**: Populates the database with sample coordinate data. |
| `balance-tree.sh` | **Maintenance**: Shell script to trigger a rebuild of the tree for optimal performance. |
| `update-index.sh` | **Maintenance**: Script to sync database changes with the in-memory index. |

---

## Sequence of Operation

1.  **Startup Phase**:
    - `server.js` starts.
    - **DB Connection**: Connects to MongoDB via Mongoose.
    - **Tree Building**: `kdTreeService` fetches all points from the database.
    - **Indexing**: `KDTree.js` organizes these points into a balanced 2-dimensional tree in memory.
2.  **Request Phase**:
    - User performs a search on the frontend.
    - `spatialRoutes.js` receives a `GET` request.
    - `spatialController.js` extracts query parameters (Latitude/Longitude).
3.  **Processing Phase**:
    - `kdTreeService.js` calls the search functions in `KDTree.js`.
    - The algorithm traverses the tree, pruning irrelevant branches, and finds the nearest neighbors.
4.  **Response Phase**:
    - The controller sends the results back to the frontend as a JSON package.

---

## Tools & Technologies

### Key Dependencies
- **Node.js**: The runtime environment.
- **Express**: The web framework for building APIs.
- **MongoDB & Mongoose**: NoSQL database for persistent storage and the ODM for data modeling.
- **Dotenv**: Manages environment variables (e.g., DB URLs).
- **Morgan**: HTTP request logger for debugging.
- **ngeohash**: Used for geohashing and coordinate manipulation.

### Development & Testing
- **Nodemon**: Automatically restarts the server during development.
- **Jest**: The testing framework for validating the KD-Tree algorithm and API endpoints.
- **Supertest**: Library for testing HTTP requests.

---

> [!NOTE]
> This backend is designed for **High Speed**. By keeping the KD-Tree in memory, we bypass slow disk-based database queries, making spatial searches almost instantaneous.
