const mongoose = require('mongoose');

const kdNodeSchema = new mongoose.Schema({
  pointId: { type: mongoose.Schema.Types.ObjectId, ref: 'SpatialPoint', required: true },
  leftChildId: { type: mongoose.Schema.Types.ObjectId, ref: 'KDNode', default: null },
  rightChildId: { type: mongoose.Schema.Types.ObjectId, ref: 'KDNode', default: null },
  depth: { type: Number, required: true, default: 0 },
  splitAxis: { type: Number, required: true, default: 0 },
  splitValue: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now }
});

kdNodeSchema.index({ depth: 1 });
kdNodeSchema.index({ pointId: 1 });

module.exports = mongoose.model('KDNode', kdNodeSchema);