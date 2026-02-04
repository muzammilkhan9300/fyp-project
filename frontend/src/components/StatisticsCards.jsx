console.log('🎯 StatisticsCards Component is RENDERING!');
console.log('🔍 Current props/stats:', { stats, loading, error });
import React from 'react';
import { Grid, Box, Typography } from '@mui/material';
import { motion } from 'framer-motion';
import {
  Assignment as TicketsIcon,
  SupportAgent as SupportIcon,
  Description as QuotesIcon,
  TrendingUp as TrendIcon,
  SolarPower as SolarIcon,
  People as PeopleIcon,
  Build as BuildIcon,
  Engineering as TechIcon
} from '@mui/icons-material';
import { useDashboardData } from '../hooks/useDashboardData';

// Skeleton Loader Component
const StatCardSkeleton = () => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ duration: 0.5 }}
  >
    <Box
      sx={{
        background: 'rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '16px',
        padding: '20px',
        height: '140px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
        <Box>
          <Box
            sx={{
              width: 80,
              height: 40,
              background: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '8px',
              mb: 1,
              animation: 'pulse 2s infinite'
            }}
          />
          <Box
            sx={{
              width: 120,
              height: 20,
              background: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '4px',
              animation: 'pulse 2s infinite'
            }}
          />
        </Box>
        <Box
          sx={{
            width: 40,
            height: 40,
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '12px',
            animation: 'pulse 2s infinite'
          }}
        />
      </Box>
      <Box
        sx={{
          width: 100,
          height: 20,
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '4px',
          animation: 'pulse 2s infinite'
        }}
      />
    </Box>
  </motion.div>
);

const DashboardSkeleton = () => (
  <Grid container spacing={3} sx={{ mb: 4 }}>
    {[1, 2, 3, 4].map((item) => (
      <Grid item xs={12} sm={6} md={3} key={item}>
        <StatCardSkeleton />
      </Grid>
    ))}
  </Grid>
);

// Error Component
const DashboardError = ({ message, onRetry }) => (
  <Box
    sx={{
      textAlign: 'center',
      p: 4,
      background: 'rgba(239, 68, 68, 0.1)',
      border: '1px solid rgba(239, 68, 68, 0.2)',
      borderRadius: '16px',
      mb: 4
    }}
  >
    <Typography variant="h6" sx={{ color: '#ef4444', mb: 2 }}>
      Failed to load data
    </Typography>
    <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)', mb: 3 }}>
      {message || 'Unable to fetch dashboard statistics'}
    </Typography>
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onRetry}
      style={{
        background: 'linear-gradient(45deg, #0ea5e9, #22d3ee)',
        border: 'none',
        padding: '10px 20px',
        borderRadius: '8px',
        color: 'white',
        fontWeight: 'bold',
        cursor: 'pointer',
        fontSize: '14px'
      }}
    >
      Try Again
    </motion.button>
  </Box>
);

// Main StatCard Component
const StatCard = ({ title, value, percentage, trend, icon, color = '#0ea5e9', loading = false }) => {
  if (loading) {
    return <StatCardSkeleton />;
  }

  const TrendIconComponent = trend === 'up' ? TrendIcon : TrendIcon;
  const trendColor = trend === 'up' ? '#22c55e' : '#ef4444';

  return (
    <motion.div
      whileHover={{ y: -5 }}
      whileTap={{ scale: 0.98 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Box
        sx={{
          background: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '16px',
          padding: '20px',
          height: '140px',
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
                fontSize: { xs: '2rem', sm: '2.5rem' },
                lineHeight: 1.2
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
              padding: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: { xs: 40, sm: 48 },
              height: { xs: 40, sm: 48 }
            }}
          >
            {icon}
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <TrendIconComponent 
            sx={{ 
              color: trendColor, 
              fontSize: { xs: '1rem', sm: '1.2rem' },
              transform: trend === 'down' ? 'rotate(45deg)' : 'none'
            }} 
          />
          <Typography
            variant="body2"
            sx={{
              color: trendColor,
              fontWeight: 'medium',
              fontSize: { xs: '0.75rem', sm: '0.875rem' }
            }}
          >
            {percentage}
          </Typography>
        </Box>
      </Box>
    </motion.div>
  );
};

// Main StatisticsCards Component
const StatisticsCards = () => {
  const { stats, loading, error, refetch } = useDashboardData();

  if (error) {
    return <DashboardError message={error} onRetry={refetch} />;
  }

  if (loading) {
    return <DashboardSkeleton />;
  }

  // Calculate real data from API responses
  const statsData = [
    {
      title: 'Total Users',
      value: stats?.totalUsers?.toString() || '0',
      percentage: '+12%', // You can calculate this from previous data
      trend: 'up',
      icon: <PeopleIcon sx={{ color: '#0ea5e9', fontSize: { xs: 20, sm: 24 } }} />,
      color: '#0ea5e9'
    },
    {
      title: 'Active Services',
      value: `${stats?.activeServices || '0'} total, ${stats?.activeServices || '0'} active`,
      percentage: '+8%',
      trend: 'up',
      icon: <BuildIcon sx={{ color: '#10b981', fontSize: { xs: 20, sm: 24 } }} />,
      color: '#10b981'
    },
    {
      title: 'Active Technicians',
      value: stats?.activeTechnicians?.toString() || '0',
      percentage: '+5%',
      trend: 'up',
      icon: <TechIcon sx={{ color: '#f59e0b', fontSize: { xs: 20, sm: 24 } }} />,
      color: '#f59e0b'
    },
    {
      title: 'Support Tickets',
      value: stats?.totalTickets?.toString() || '0',
      percentage: '-3%',
      trend: 'down',
      icon: <SupportIcon sx={{ color: '#ef4444', fontSize: { xs: 20, sm: 24 } }} />,
      color: '#ef4444'
    }
  ];

  return (
    <Grid container spacing={3} sx={{ mb: 4 }}>
      {statsData.map((stat, index) => (
        <Grid item xs={12} sm={6} md={3} key={index}>
          <StatCard
            title={stat.title}
            value={stat.value}
            percentage={stat.percentage}
            trend={stat.trend}
            icon={stat.icon}
            color={stat.color}
            loading={loading}
          />
        </Grid>
      ))}
    </Grid>
  );
};

export default StatisticsCards;