// backend/routes/projectRoutes.js
const express = require('express');
const Project = require('../models/Project');
const Lead = require('../models/Leads.model');
const { auth } = require('../middleware/auth');
const router = express.Router();

// Get all projects with population
router.get('/', auth, async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('lead', 'name email phone status')
      .populate('assignedTo', 'name email role')
      .sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// Get customer projects
router.get('/customer', async (req, res) => {
  try {
    const { email } = req.query;
    
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const projects = await Project.find({ 
      'customer.email': email.toLowerCase() 
    })
    .populate('assignedTeam', 'name email phone')
    .sort({ createdAt: -1 });

    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get project by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('lead', 'name email phone status source notes')
      .populate('assignedTo', 'name email role phone');
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    res.json(project);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new project
router.post('/', auth, async (req, res) => {
  try {
    // Verify lead exists
    const lead = await Lead.findById(req.body.lead);
    if (!lead) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    const project = new Project(req.body);
    await project.save();
    
    // Update lead status to converted if creating project
    if (lead.status !== 'Converted') {
      lead.status = 'Converted';
      await lead.save();
    }

    await project.populate('lead', 'name email phone status');
    await project.populate('assignedTo', 'name email role');
    
    res.status(201).json(project);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update project
router.put('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
    .populate('lead', 'name email phone status')
    .populate('assignedTo', 'name email role');
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    res.json(project);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete project
router.delete('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get projects by status
router.get('/status/:status', auth, async (req, res) => {
  try {
    const projects = await Project.find({ status: req.params.status })
      .populate('lead', 'name email phone')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;