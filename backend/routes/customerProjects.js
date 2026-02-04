const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const { customerAuth } = require('../middleware/customerAuth');

// @desc    Get all projects for logged-in customer
// @route   GET /api/customer/projects
// @access  Private (Customer)
router.get('/', customerAuth, async (req, res) => {
  try {
    const customerEmail = req.customer.email;
    
    console.log('🏗️ Fetching projects for customer:', customerEmail);

    const projects = await Project.find({ 'customer.email': customerEmail })
      .sort({ createdAt: -1 });

    console.log(`✅ Found ${projects.length} projects for customer ${customerEmail}`);

    res.json({
      success: true,
      count: projects.length,
      projects
    });

  } catch (error) {
    console.error('❌ Error fetching customer projects:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching your projects'
    });
  }
});

// @desc    Get single project for logged-in customer
// @route   GET /api/customer/projects/:id
// @access  Private (Customer)
router.get('/:id', customerAuth, async (req, res) => {
  try {
    const customerEmail = req.customer.email;
    const projectId = req.params.id;

    console.log('🔍 Fetching project details:', { projectId, customerEmail });

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Check if project belongs to this customer
    if (project.customer.email !== customerEmail) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. This project does not belong to you.'
      });
    }

    console.log('✅ Project access granted:', project.projectNumber);

    res.json({
      success: true,
      project
    });

  } catch (error) {
    console.error('❌ Error fetching project details:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid project ID'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error fetching project details'
    });
  }
});

module.exports = router;