import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';

const ComplaintsDistribution = () => {
  return (
    <Card sx={{ 
      background: 'rgba(255, 255, 255, 0.05)',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      borderRadius: '16px',
      p: 3,
      height: '100%'
    }}>
      <CardContent sx={{ p: 0 }}>
        <Typography 
          variant="h6" 
          sx={{ 
            color: 'white', 
            mb: 3,
            fontWeight: '600',
            background: 'linear-gradient(45deg, #0ea5e9, #22d3ee)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}
        >
          Complaints Distribution
        </Typography>
        
        <Box sx={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(2, 1fr)', 
          gap: 2,
          color: 'rgba(255, 255, 255, 0.7)'
        }}>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: '500', mb: 1 }}>Operating</Typography>
            <Typography variant="body2" sx={{ fontWeight: '500', mb: 1 }}>In Progress</Typography>
          </Box>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: '500', mb: 1 }}>Completed</Typography>
            <Typography variant="body2" sx={{ fontWeight: '500', mb: 1 }}>Canceled</Typography>
          </Box>
        </Box>
        
        <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.5)', mt: 2, fontStyle: 'italic' }}>
          Progress bars coming soon...
        </Typography>
      </CardContent>
    </Card>
  );
};

export default ComplaintsDistribution;