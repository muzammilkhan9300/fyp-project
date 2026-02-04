import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from '@mui/icons-material';

const StatCard = ({ title, value, percentage, trend, icon, color = '#0ea5e9' }) => {
  return (
    <motion.div whileHover={{ y: -5 }} whileTap={{ scale: 0.98 }}>
      <Card
        sx={{
          background: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '16px',
          padding: '20px',
          height: '100%',
          position: 'relative',
          overflow: 'hidden',
          transition: 'all 0.3s ease',
          '&:hover': {
            borderColor: 'rgba(14, 165, 233, 0.4)',
            boxShadow: `0 0 25px ${color}40`,
            transform: 'translateY(-2px)'
          },
        }}
      >
        {/* Glowing effect */}
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '3px',
            background: `linear-gradient(90deg, ${color}, transparent)`,
            opacity: 0.6
          }}
        />
        
        <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Box>
              <Typography 
                variant="h3" 
                component="div"
                sx={{
                  fontWeight: 'bold',
                  background: `linear-gradient(45deg, ${color}, ${color}cc)`,
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  textShadow: `0 0 10px ${color}40`,
                  fontSize: { xs: '2rem', sm: '2.5rem' }
                }}
              >
                {value}
              </Typography>
              <Typography 
                variant="body2" 
                sx={{ 
                  color: 'rgba(255, 255, 255, 0.7)',
                  mt: 0.5,
                  fontSize: { xs: '0.8rem', sm: '0.9rem' }
                }}
              >
                {title}
              </Typography>
            </Box>
            
            <Box
              sx={{
                background: `rgba(${parseInt(color.slice(1, 3), 16)}, ${parseInt(color.slice(3, 5), 16)}, ${parseInt(color.slice(5, 7), 16)}, 0.1)`,
                borderRadius: '12px',
                padding: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {icon}
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {trend === 'up' ? (
              <TrendingUp sx={{ color: '#22c55e', fontSize: '1rem' }} />
            ) : (
              <TrendingDown sx={{ color: '#ef4444', fontSize: '1rem' }} />
            )}
            <Typography
              variant="body2"
              sx={{
                color: trend === 'up' ? '#22c55e' : '#ef4444',
                fontWeight: 'medium',
                fontSize: { xs: '0.75rem', sm: '0.875rem' }
              }}
            >
              {percentage}
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default StatCard;