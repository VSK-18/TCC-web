const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema({
  studentName: { 
    type: String, 
    required: true, 
    trim: true 
  },
  parentName: { 
    type: String, 
    required: true, 
    trim: true 
  },
  email: { 
    type: String, 
    required: true, 
    lowercase: true, 
    trim: true 
  },
  phone: { 
    type: String, 
    required: true 
  },
  age: { 
    type: Number, 
    required: true 
  },
  grade: { 
    type: String, 
    required: true 
  },
  program: { 
    type: String, 
    required: true 
  },
  school: { 
    type: String, 
    trim: true 
  },
  message: { 
    type: String 
  },
  status: { 
    type: String, 
    enum: ['pending', 'confirmed', 'cancelled'], 
    default: 'pending' 
  }
}, { timestamps: true });

module.exports = mongoose.model('Registration', registrationSchema);
