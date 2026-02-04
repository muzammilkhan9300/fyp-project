// routes/dashboard.js
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Project = require('../models/Project');
const Ticket = require('../models/Ticket');
const Quotation = require('../models/Quotation');

// GET /api/dashboard/stats
router.get('/stats', async (req, res) => {
  try {
    const [
      totalUsers,
      totalProjects,
      activeProjects,
      totalTechnicians,
      totalTickets,
      openTickets,
      totalQuotations,
      pendingQuotations
    ] = await Promise.all([
      User.countDocuments(),
      Project.countDocuments(),
      Project.countDocuments({ status: { $in: ['In Progress', 'Planning'] } }),
      User.countDocuments({ role: 'technician', status: 'active' }),
      Ticket.countDocuments(),
      Ticket.countDocuments({ status: 'open' }),
      Quotation.countDocuments(),
      Quotation.countDocuments({ status: 'pending' })
    ]);

    res.json({
      totalUsers,
      totalProjects,
      activeProjects,
      totalTechnicians,
      totalTickets,
      openTickets,
      totalQuotations,
      pendingQuotations
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/dashboard/installation-stats
// GET /api/dashboard/installation-stats
router.get('/installation-stats', async (req, res) => {
  try {
    const stats = await Project.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);
    
    console.log('📊 Raw project stats:', stats);
    
    // Convert to the format your frontend chart expects
    const installationStats = {
      operating: 0, 
      inProgress: 0, 
      completed: 0, 
      canceled: 0
    };
    
    // Calculate total projects for percentages
    const totalProjects = stats.reduce((total, stat) => total + stat.count, 0);
    console.log('📊 Total projects:', totalProjects);
    
    // Map YOUR Project statuses to the chart categories
    stats.forEach(stat => {
      const percentage = totalProjects > 0 ? Math.round((stat.count / totalProjects) * 100) : 0;
      
      switch(stat._id) {
        case 'Planning':
          installationStats.operating = percentage;
          break;
        case 'In Progress':
          installationStats.inProgress = percentage;
          break;
        case 'Completed':
          installationStats.completed = percentage;
          break;
        case 'Cancelled':
          installationStats.canceled = percentage;
          break;
        case 'On Hold':
          // Distribute "On Hold" between operating and inProgress
          installationStats.operating += Math.round(percentage / 2);
          installationStats.inProgress += Math.round(percentage / 2);
          break;
        default:
          console.log('Unknown status:', stat._id);
      }
    });

    console.log('✅ Final installation stats:', installationStats);
    res.json(installationStats);
    
  } catch (error) {
    console.error('❌ Installation stats error:', error);
    res.status(500).json({ message: error.message });
  }
});

// GET /api/dashboard/recent-activities
// GET /api/dashboard/recent-activities - FIXED VERSION
router.get('/recent-activities', async (req, res) => {
  try {
    console.log('🔄 Fetching recent activities...');
    
    const [recentInstallations, recentComplaints] = await Promise.all([
      // FIXED: Your Project model uses 'lead', not 'customer'
      Project.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('lead', 'name email') // Changed from 'customer' to 'lead'
        .select('name description status systemSize location createdAt progress'),
      // FIXED: Your Ticket model uses 'customer' correctly
      Ticket.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('customer', 'name email')
        .populate('assignedTo', 'name')
        .select('title description status priority category createdAt')
    ]);

    console.log('📊 Recent installations:', recentInstallations.length);
    console.log('📊 Recent complaints:', recentComplaints.length);
    console.log('Sample project:', recentInstallations[0]);
    console.log('Sample ticket:', recentComplaints[0]);
    
    res.json({ 
      recentInstallations, 
      recentComplaints 
    });
    
  } catch (error) {
    console.error('❌ Recent activities error:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;