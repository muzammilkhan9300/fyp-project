const mongoose = require('mongoose');
const Project = require('../models/Project');

const createSampleProjects = async () => {
  try {
    await mongoose.connect('mongodb://localhost:27017/solartechpro');
    
    const sampleProjects = [
      {
        name: '5kW Residential Solar Installation',
        customerName: 'Test Customer',
        customerEmail: 'test@customer.com', // Use the email you registered with
        customerPhone: '03001234567',
        address: 'Karachi, Pakistan',
        systemSize: 5.5,
        estimatedCost: 450000,
        status: 'in-progress',
        startDate: new Date('2024-01-15'),
        estimatedCompletion: new Date('2024-02-28'),
        description: 'Complete solar system installation for residential property'
      },
      {
        name: '10kW Commercial Solar System',
        customerName: 'Test Customer', 
        customerEmail: 'test@customer.com',
        customerPhone: '03001234567',
        address: 'Lahore, Pakistan',
        systemSize: 10,
        estimatedCost: 850000,
        status: 'planning',
        startDate: new Date('2024-03-01'),
        estimatedCompletion: new Date('2024-04-15'),
        description: 'Commercial solar installation for business premises'
      }
    ];

    await Project.insertMany(sampleProjects);
    console.log('Sample projects created successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error creating sample projects:', error);
    process.exit(1);
  }
};

createSampleProjects();