const mongoose = require('mongoose');

const queryResultSchema = new mongoose.Schema({
  queryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Query', required: true },
  pointId: { type: mongoose.Schema.Types.ObjectId, ref: 'SpatialPoint', required: true },
  distance: { type: Number, required: true },
  rank: { type: Number, required: true }
});

queryResultSchema.index({ queryId: 1 });
queryResultSchema.index({ pointId: 1 });

module.exports = mongoose.model('QueryResult', queryResultSchema);