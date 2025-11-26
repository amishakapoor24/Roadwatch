const mongoose = require('mongoose');


const postedBySchema = new mongoose.Schema({
  id: String,
  name: String,
  email: String
}, { _id: false });

const reportSchema = new mongoose.Schema({
  from: { type: String, required: true },
  to: { type: String, required: true },
  // convenience route field for older clients
  route: { type: String },
  condition: { type: String, required: true },
  imageUrl: { type: String },
  postedBy: postedBySchema,
  createdAt: { type: Date, default: Date.now }
});

// virtual to always expose a route string
reportSchema.virtual('routeString').get(function(){
  if (this.from && this.to) return `${this.from} → ${this.to}`
  return this.route || ''
})

reportSchema.set('toObject', { virtuals: true })
reportSchema.set('toJSON', { virtuals: true })

module.exports = mongoose.model('Report', reportSchema);
