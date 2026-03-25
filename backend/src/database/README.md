# Database Module

This directory is reserved for database-related assets (connection helpers, models, seed utilities).

No runtime code has been moved yet to avoid altering existing imports. When you are ready to refactor,
consider moving Mongoose connection logic from `src/server.js` and schemas from `src/models/` into
this folder and exporting them through a small `index.js`.
