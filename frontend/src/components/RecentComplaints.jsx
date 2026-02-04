import React from 'react';
import { Card, CardContent, Typography, Box, Chip, IconButton } from '@mui/material';
import { motion } from 'framer-motion';
import {
  Visibility as ViewIcon,
  Warning as WarningIcon,
  CalendarToday as DateIcon
} from '@mui/icons-material';

const RecentComplaints = () => {
  const complaints = [
    { id: 1, customer: 'Rahim Khan', date: '2024-01-15', issue: 'Inverter Not Working', status: 'Open', priority: 'High' },
    { id: 2, customer: 'Ayesha Malik', date: '2024-01-14', issue: 'Panel Cleaning', status: 'In Progress', priority: 'Medium' },
    { id: 3, customer: 'Bilal Ahmed', date: '2024-01-13', issue: 'System Offline', status: 'Resolved', priority: 'High' },
    { id: 4, customer: 'Zainab Hassan', date: '2024-01-12', issue: 'Battery Issue', status: 'Open', priority: 'Low' }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'Open': return '#ef4444';
      case 'In Progress': return '#f59e0b';
      case 'Resolved': return '#10b981';
      default: return '#64748b';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return '#ef4444';
      case 'Medium': return '#f59e0b';
      case 'Low': return '#10b981';
      default: return '#64748b';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
    >
      <Card
        sx={{
          background: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '16px',
          p: 3,
          height: '100%',
          '&:hover': {
            borderColor: 'rgba(14, 165, 233, 0.3)',
            boxShadow: '0 0 20px rgba(14, 165, 233, 0.2)'
          }
        }}
      >
        <CardContent sx={{ p: 0 }}>
          {/* Header */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography 
              variant="h6" 
              sx={{ 
                color: 'white',
                fontWeight: '600',
                background: 'linear-gradient(45deg, #0ea5e9, #22d3ee)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}
            >
              Recent Complaints
            </Typography>
            <Chip 
              label={`${complaints.length} Total`} 
              size="small"
              sx={{ 
                background: 'rgba(239, 68, 68, 0.1)',
                color: '#ef4444',
                fontWeight: '500'
              }}
            />
          </Box>

          {/* Complaints List */}
          <Box sx={{ spaceY: 2 }}>
            {complaints.map((complaint, index) => (
              <motion.div
                key={complaint.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 + 0.1 }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    p: 2,
                    borderRadius: '12px',
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      background: 'rgba(239, 68, 68, 0.05)',
                      borderColor: 'rgba(239, 68, 68, 0.2)',
                      transform: 'translateX(4px)'
                    }
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box
                      sx={{
                        background: 'rgba(239, 68, 68, 0.1)',
                        borderRadius: '50%',
                        padding: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <WarningIcon sx={{ color: '#ef4444', fontSize: '1.2rem' }} />
                    </Box>
                    <Box>
                      <Typography 
                        variant="body1" 
                        sx={{ 
                          color: 'white', 
                          fontWeight: '500',
                          fontSize: { xs: '0.9rem', sm: '1rem' }
                        }}
                      >
                        {complaint.customer}
                      </Typography>
                      <Typography 
                        variant="caption" 
                        sx={{ 
                          color: 'rgba(255, 255, 255, 0.7)',
                          display: 'block',
                          mt: 0.5
                        }}
                      >
                        {complaint.issue}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                        <DateIcon sx={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '0.8rem' }} />
                        <Typography 
                          variant="caption" 
                          sx={{ color: 'rgba(255, 255, 255, 0.6)' }}
                        >
                          {complaint.date}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip
                      label={complaint.status}
                      size="small"
                      sx={{
                        background: `${getStatusColor(complaint.status)}20`,
                        color: getStatusColor(complaint.status),
                        fontWeight: '500',
                        fontSize: '0.7rem'
                      }}
                    />
                    <Chip
                      label={complaint.priority}
                      size="small"
                      sx={{
                        background: `${getPriorityColor(complaint.priority)}20`,
                        color: getPriorityColor(complaint.priority),
                        fontWeight: '500',
                        fontSize: '0.7rem'
                      }}
                    />
                    <IconButton
                      size="small"
                      sx={{
                        color: 'rgba(255, 255, 255, 0.6)',
                        '&:hover': {
                          color: '#0ea5e9',
                          background: 'rgba(14, 165, 233, 0.1)'
                        }
                      }}
                    >
                      <ViewIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
              </motion.div>
            ))}
          </Box>

          {/* View All Button */}
          <Box sx={{ textAlign: 'center', mt: 3 }}>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Chip
                label="View All Complaints"
                clickable
                sx={{
                  background: 'linear-gradient(45deg, rgba(239, 68, 68, 0.2), rgba(245, 158, 11, 0.1))',
                  color: '#ef4444',
                  fontWeight: '500',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  '&:hover': {
                    background: 'linear-gradient(45deg, rgba(239, 68, 68, 0.3), rgba(245, 158, 11, 0.2))',
                    boxShadow: '0 0 15px rgba(239, 68, 68, 0.2)'
                  }
                }}
              />
            </motion.div>
          </Box>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default RecentComplaints;