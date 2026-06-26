const Form = require('../models/Form');

// Create Form
const createForm = async (req, res) => {
  try {
    const { title, description } = req.body;
    const form = await Form.create({
      user: req.userId,
      title,
      description,
      fields: []
    });
    res.status(201).json(form);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// Get All Forms (user ke)
const getForms = async (req, res) => {
  try {
    const forms = await Form.find({ user: req.userId }).sort({ createdAt: -1 });
    res.json(forms);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// Get Single Form
const getForm = async (req, res) => {
  try {
    const form = await Form.findById(req.params.id);
    if (!form) return res.status(404).json({ error: 'Form not found' });
    res.json(form);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// Update Form
const updateForm = async (req, res) => {
  try {
    const form = await Form.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      req.body,
      { new: true }
    );
    if (!form) return res.status(404).json({ error: 'Form not found' });
    res.json(form);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// Delete Form
const deleteForm = async (req, res) => {
  try {
    const form = await Form.findOneAndDelete({
      _id: req.params.id,
      user: req.userId
    });
    if (!form) return res.status(404).json({ error: 'Form not found' });
    res.json({ message: 'Form deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// Publish/Unpublish Form
const togglePublish = async (req, res) => {
  try {
    const form = await Form.findById(req.params.id);
    if (!form) return res.status(404).json({ error: 'Form not found' });
    
    form.isPublished = !form.isPublished;
    await Form.findByIdAndUpdate(req.params.id, { isPublished: form.isPublished });
    
    res.json({ ...form.toObject(), isPublished: form.isPublished });
  } catch (err) {
    console.log('Publish error:', err.message);
    res.status(500).json({ error: err.message });
  }
};

module.exports = { createForm, getForms, getForm, updateForm, deleteForm, togglePublish };