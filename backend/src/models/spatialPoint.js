const mongoose = require('mongoose');

const spatialPointSchema = new mongoose.Schema({
  x: { type: Number, required: true },
  y: { type: Number, required: true },
  z: { type: Number, default: 0 },
  label: { type: String, trim: true },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  createdAt: { type: Date, default: Date.now }
});

spatialPointSchema.index({ x: 1 });
spatialPointSchema.index({ y: 1 });
spatialPointSchema.index({ z: 1 });

module.exports = mongoose.model('SpatialPoint', spatialPointSchema);