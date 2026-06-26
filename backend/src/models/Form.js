const mongoose = require('mongoose');

const fieldSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['text', 'email', 'number', 'phone', 'numerical codes', 'dropdown', 'checkbox', 'radio', 'date', 'textarea'],
    required: true
  },
  label: { type: String, required: true },
  placeholder: String,
  options: [String],
  required: { type: Boolean, default: false },
  order: { type: Number, default: 0 },
  min: String,
  max: String,
  minDate: String,
  maxDate: String,
  wordLimit: Number,
  digitLimit: Number,
  maxLength: Number,
});

const formSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: { type: String, required: true },
  description: String,
  fields: [fieldSchema],
  isPublished: { type: Boolean, default: false },
  views: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Form', formSchema);