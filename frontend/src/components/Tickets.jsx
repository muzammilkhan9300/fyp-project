import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';

const Tickets = () => {
  return (
    <Card sx={{ 
      background: 'rgba(255, 255, 255, 0.05)',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      borderRadius: '16px',
      p: 3
    }}>
      <CardContent>
        <Typography variant="h6" sx={{ color: 'white', mb: 2 }}>
          Support Tickets Distribution
        </Typography>
        <Box sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
          Coming soon with status charts...
        </Box>
      </CardContent>
    </Card>
  );
};

export default Tickets;