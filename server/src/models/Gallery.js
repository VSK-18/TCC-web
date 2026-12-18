const mongoose = require('mongoose');

const gallerySchema = new mongoose.Schema({
  imageUrl: { 
    type: String, 
    required: true 
  },
  caption: { 
    type: String, 
    required: true 
  },
  category: { 
    type: String, 
    required: true, 
    default: 'Robotics' 
  }
}, { timestamps: true });

module.exports = mongoose.model('Gallery', gallerySchema);
