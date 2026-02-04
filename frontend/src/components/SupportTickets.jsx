import React from 'react';
import { Card, CardContent, Typography, Box, LinearProgress } from '@mui/material';

const SupportTickets = ({ dashboardData }) => {
  const ticketData = [
    { status: 'Open', count: dashboardData?.openTickets || 0, color: '#ef4444' },
    { status: 'In Progress', count: Math.round((dashboardData?.totalTickets || 0) * 0.23), color: '#f59e0b' },
    { status: 'Resolved', count: Math.round((dashboardData?.totalTickets || 0) * 0.29), color: '#10b981' },
    { status: 'Closed', count: Math.round((dashboardData?.totalTickets || 0) * 0.13), color: '#6b7280' },
  ];

  const totalTickets = dashboardData?.totalTickets || 0;

  return (
    <Card sx={{ 
      background: 'rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(20px)',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      borderRadius: 2,
      color: 'white',
      height: '100%'
    }}>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ 
          color: '#0ea5e9',
          mb: 2,
          fontWeight: 'bold'
        }}>
          Support Tickets Distribution
        </Typography>

        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Typography variant="h3" sx={{ 
            color: '#0ea5e9',
            fontWeight: 'bold',
            mb: 0.5
          }}>
            {totalTickets}
          </Typography>
          <Typography variant="body2" sx={{ 
            color: 'rgba(255, 255, 255, 0.7)'
          }}>
            Total Tickets
          </Typography>
        </Box>

        {ticketData.map((ticket, index) => {
          const percentage = totalTickets > 0 ? Math.round((ticket.count / totalTickets) * 100) : 0;
          
          return (
            <Box key={index} sx={{ mb: 2.5 }}>
              <Box sx={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                mb: 1
              }}>
                <Typography variant="body2" sx={{ 
                  color: 'rgba(255, 255, 255, 0.9)',
                  fontWeight: '500'
                }}>
                  {ticket.status}
                </Typography>
                <Typography variant="body2" sx={{ 
                  color: 'white',
                  fontWeight: 'bold'
                }}>
                  {ticket.count} ({percentage}%)
                </Typography>
              </Box>
              
              <LinearProgress 
                variant="determinate" 
                value={percentage}
                sx={{
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  '& .MuiLinearProgress-bar': {
                    backgroundColor: ticket.color,
                    borderRadius: 4,
                  }
                }}
              />
            </Box>
          );
        })}
      </CardContent>
    </Card>
  );
};

export default SupportTickets;