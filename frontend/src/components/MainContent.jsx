import React from 'react';
import { Box, Container, Grid } from '@mui/material';
import { motion } from 'framer-motion';
import StatisticsCards from './StatisticsCards';
import ComplaintsDistribution from './ComplaintsDistribution';
import SupportTickets from './SupportTickets';
import QuotationsStatus from './QuotationsStatus';
import RecentActivity from './RecentActivity';
import { Typography } from '@mui/material';

const MainContent = () => {
  return (
    <Box 
      component="main"
      sx={{ 
        flex: 1,
        p: { xs: 2, sm: 3 },
        background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.8) 0%, rgba(30, 41, 59, 0.8) 100%)',
        backdropFilter: 'blur(10px)',
        overflowY: 'auto',
        minHeight: 'calc(100vh - 64px)',
        pb: 8 // Space for footer
      }}
    >
      <Container maxWidth="xl" sx={{ px: { xs: 0, sm: 2 } }}>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          {/* Statistics Cards Row */}
          <StatisticsCards />
          
          {/* Charts and Distribution Sections */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} md={6}>
              <ComplaintsDistribution />
            </Grid>
            <Grid item xs={12} md={6}>
              <SupportTickets />
            </Grid>
          </Grid>
          
          {/* Quotations and Recent Activity */}
          <Grid container spacing={3}>
            <Grid item xs={12} lg={8}>
              <QuotationsStatus />
            </Grid>
            <Grid item xs={12} lg={4}>
              <RecentActivity />
            </Grid>
          </Grid>
        </motion.div>
      </Container>
    </Box>
  );
};

export default MainContent;