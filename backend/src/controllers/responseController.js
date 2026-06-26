const Response = require('../models/Response');
const Form = require('../models/Form');

// Submit Response (public)
const submitResponse = async (req, res) => {
  try {
    const form = await Form.findById(req.params.id);
    if (!form) return res.status(404).json({ error: 'Form not found' });
    if (!form.isPublished) return res.status(403).json({ error: 'Form is not published' });

    const response = await Response.create({
      form: req.params.id,
      answers: req.body.answers
    });

    res.status(201).json(response);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// Get All Responses (form owner)
const getResponses = async (req, res) => {
  try {
    const form = await Form.findOne({
      _id: req.params.id,
      user: req.userId
    });
    if (!form) return res.status(404).json({ error: 'Form not found' });

    const responses = await Response.find({ form: req.params.id })
      .sort({ createdAt: -1 });

    res.json(responses);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// Delete Response
const deleteResponse = async (req, res) => {
  try {
    await Response.findByIdAndDelete(req.params.responseId);
    res.json({ message: 'Response deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { submitResponse, getResponses, deleteResponse };