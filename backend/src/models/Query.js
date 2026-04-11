const mongoose = require('mongoose');

const querySchema = new mongoose.Schema({
  queryPoint: { type: Object, required: true },
  radius: { type: Number, default: null },
  kNeighbors: { type: Number, default: null },
  queryType: { type: String, required: true },
  resultsCount: { type: Number, default: 0 },
  execTimeMs: { type: Number, default: 0 },
  queriedAt: { type: Date, default: Date.now }
});

querySchema.index({ queryType: 1 });
querySchema.index({ queriedAt: 1 });

module.exports = mongoose.model('Query', querySchema);