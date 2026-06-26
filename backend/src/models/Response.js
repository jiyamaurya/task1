const mongoose = require('mongoose');

const responseSchema = new mongoose.Schema({
  form: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Form',
    required: true
  },
  answers: [
    {
      fieldId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
      },
      label: String,
      value: mongoose.Schema.Types.Mixed
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model('Response', responseSchema);