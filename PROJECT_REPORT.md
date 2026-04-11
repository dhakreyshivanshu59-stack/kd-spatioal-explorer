# Project Report: KD-Tree Spatial Query Handler

## 1. Project Overview
The KD-Tree Spatial Query Handler is a high-performance backend system designed for efficient location-based services. It utilizes an in-memory balanced KD-Tree to perform complex spatial operations, such as K-Nearest Neighbor (KNN) and range searches, with minimal latency.

## 2. Backend Component (backend/src/)

### Core Initialization
- server.js: The primary entry point. Initializes the MongoDB connection, registers application models, and bootstraps the KD-Tree in memory.
- app.js: Configures Express middleware, security headers, and defines the primary API routing structure.

### Database Models (models/)
- spatialPoint.js: Schema for raw spatial coordinates (X, Y, Z) and associated metadata.
- Location.js: GeoJSON-compatible schema optimized for MongoDB geospatial indexing and geohashing.
- KDNode.js: Persistent storage schema for the KD-Tree structure, enabling tree state management.
- Query.js: Audit model that logs performance metrics and parameters for spatial queries.
- QueryResult.js: Results tracking model associated with historical query data.

### Business Logic & Algorithms
- kdtree/KDTree.js: The core algorithmic engine. Implements tree construction, balancing (median splitting), and searching logic.
- services/kdTreeService.js: Orchestrates communication between the API layer and the KD-Tree implementation.
- services/mockLocations.js: Provides synthetic data for development and testing environments.

### API Controllers & Routes
- controllers/spatialController.js: Orchestrates request validation and response formatting for spatial endpoints.
- routes/spatialRoutes.js: Defines the RESTful API contract for spatial search operations.

## 3. Frontend Component (frontend/)
- index.html: User interface for map-based visualization of spatial queries.
- script.js: Manages Leaflet map state, user interaction, and asynchronous communication with the backend API.
- style.css: Modern, responsive styling for the dashboard interface.
- vite.config.js: Build configuration for the frontend development server and production assets.

## 4. Maintenance & Utility Scripts (scripts/)
- seed.js / seed_india.js: Populate the database with geographical datasets (New York and India samples).
- check_db.js: Diagnostic utility for MongoDB connectivity and data integrity.
- check_backend.js: Structural audit tool to ensure backend consistency and syntax validity.
- stress_test.js: Performance benchmarking tool for high-concurrency query simulation.
- setup-hooks.js: Installs Git hooks for automated spatial index versioning.

## 5. System Configuration
- .env: Manages environment-sensitive variables such as MongoDB URI and server port.
- package.json: Manifest for project dependencies, scripts, and metadata.
- data/index-version.json: Automatically updated metadata tracking the current version of the spatial index.

## 6. Documentation
- BACKEND_OVERVIEW.md: Deep dive into backend logic and operational sequence.
- README.md: General setup instructions and quick-start guide.
- docs/ARCHITECTURE.md: Technical specification of the KD-Tree implementation.
