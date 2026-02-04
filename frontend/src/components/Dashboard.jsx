import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Box, Grid, Typography, Alert, CircularProgress } from '@mui/material';
import { motion } from 'framer-motion';
import Header from './Header';
import Sidebar from './Sidebar';
import DashboardOverview from './DashboardOverview';
import InstallationStats from './InstallationStats';
import SupportTickets from './SupportTickets';
import QuotationsStatus from './QuotationsStatus';
import RecentActivity from './RecentActivity';
import Footer from './Footer';

const Dashboard = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // In Dashboard.jsx - Add integrated stats
const [dashboardStats, setDashboardStats] = useState({
  totalLeads: 0,
  newLeads: 0,
  totalProjects: 0,
  activeProjects: 0,
  totalQuotes: 0,
  pendingQuotes: 0,
  totalRevenue: 0,
  monthlyRevenue: 0
});

const fetchDashboardStats = async () => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch('http://localhost:5000/api/dashboard/stats', {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (response.ok) {
      const stats = await response.json();
      setDashboardStats(stats);
    }
  } catch (err) {
    console.error('Error fetching dashboard stats:', err);
  }
};

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:5000/api/dashboard/stats', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const data = await response.json();
          setDashboardData(data);
        } else if (response.status === 401) {
          setError('Authentication failed. Please login again.');
        } else {
          setError('Failed to load dashboard data');
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        setError('Network error. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: 10, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.4,
        ease: "easeOut"
      }
    }
  };

  // Loading state
  if (loading) {
    return (
      <Box sx={{ 
        display: 'flex', 
        flexDirection: 'column',
        minHeight: '100vh', 
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0c4a6e 100%)',
        justifyContent: 'center',
        alignItems: 'center',
        color: 'white'
      }}>
        <CircularProgress sx={{ color: '#0ea5e9', mb: 2 }} />
        <Typography variant="h6">Loading Dashboard...</Typography>
      </Box>
    );
  }

  // Error state
  if (error) {
    return (
      <Box sx={{ 
        display: 'flex', 
        flexDirection: 'column',
        minHeight: '100vh', 
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0c4a6e 100%)',
        justifyContent: 'center',
        alignItems: 'center',
        p: 3
      }}>
        <Alert 
          severity="error" 
          sx={{ 
            maxWidth: 400,
            background: 'rgba(255, 255, 255, 0.1)',
            color: 'white',
            border: '1px solid rgba(255, 255, 255, 0.2)'
          }}
        >
          {error}
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ 
      display: 'flex', 
      flexDirection: 'column',
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0c4a6e 100%)',
      overflow: 'hidden'
    }}>
      
      <Box sx={{ display: 'flex', flex: 1 }}>
        <Sidebar currentUser={currentUser} />
        
        <Box sx={{ 
          flex: 1, 
          display: 'flex', 
          flexDirection: 'column',
          minWidth: 0,
          marginLeft: { xs: 0, md: '250px' }, // Reduced sidebar width
          width: { md: 'calc(100% - 250px)' } // Better width calculation
        }}>
          <Header currentUser={currentUser} onLogout={handleLogout} />
          
          {/* Main Content Area - Reduced padding and better spacing */}
          <Box sx={{ 
            p: { xs: 1.5, sm: 2, md: 2.5 }, // Reduced padding
            flex: 1,
            overflow: 'auto',
            maxHeight: 'calc(100vh - 64px)' // Prevent overflow
          }}>
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              style={{ height: '100%' }}
            >
              <Grid container spacing={2}> {/* Reduced grid spacing */}
                
                {/* Left Column - Main Content */}
                <Grid item xs={12} lg={8}>
                  <Grid container spacing={2}>
                    
                    {/* Dashboard Overview */}
                    <Grid item xs={12}>
                      <motion.div variants={itemVariants} style={{ height: '100%' }}>
                        <DashboardOverview dashboardData={dashboardData} />
                      </motion.div>
                    </Grid>
                    
                    {/* Charts Row */}
                    <Grid item xs={12}>
                      <Grid container spacing={2}>
                        <Grid item xs={12} md={6}>
                          <motion.div variants={itemVariants} style={{ height: '100%' }}>
                            <InstallationStats dashboardData={dashboardData} />
                          </motion.div>
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <motion.div variants={itemVariants} style={{ height: '100%' }}>
                            <SupportTickets dashboardData={dashboardData} />
                          </motion.div>
                        </Grid>
                      </Grid>
                    </Grid>
                    
                    {/* Recent Activities */}
                    <Grid item xs={12}>
                      <motion.div variants={itemVariants} style={{ height: '100%' }}>
                        <RecentActivity dashboardData={dashboardData} />
                      </motion.div>
                    </Grid>
                    
                  </Grid>
                </Grid>
                
                {/* Right Column - Sidebar Content */}
                <Grid item xs={12} lg={4}>
                  <Grid container spacing={2}>
                    
                    {/* Quotations Status */}
                    <Grid item xs={12}>
                      <motion.div variants={itemVariants} style={{ height: '100%' }}>
                        <QuotationsStatus dashboardData={dashboardData} />
                      </motion.div>
                    </Grid>
                    
                    {/* Company Info Card */}
                    <Grid item xs={12}>
                      <motion.div variants={itemVariants} style={{ height: '100%' }}>
                        <Box sx={{
                          p: 2.5,
                          background: 'rgba(255, 255, 255, 0.1)',
                          backdropFilter: 'blur(20px)',
                          border: '1px solid rgba(255, 255, 255, 0.2)',
                          borderRadius: 2,
                          color: 'white',
                          position: 'relative',
                          overflow: 'hidden',
                          height: '100%',
                          '&::before': {
                            content: '""',
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            height: '2px',
                            background: 'linear-gradient(90deg, transparent, #0ea5e9, transparent)',
                            animation: 'glow 2s infinite'
                          }
                        }}>
                          <Typography variant="h6" gutterBottom sx={{ 
                            color: '#0ea5e9',
                            fontSize: '1.1rem',
                            mb: 1.5
                          }}>
                            SolarTechPro
                          </Typography>
                          
                          <Typography variant="body2" sx={{ 
                            mb: 2, 
                            color: 'rgba(255, 255, 255, 0.8)',
                            lineHeight: 1.5,
                            fontSize: '0.9rem'
                          }}>
                            Leading provider of solar energy solutions with professional installation and 24/7 support.
                          </Typography>
                          
                          <Box sx={{ mb: 2 }}>
                            <Typography variant="subtitle2" sx={{ 
                              color: '#0ea5e9', 
                              fontWeight: 'bold',
                              mb: 0.5,
                              fontSize: '0.85rem'
                            }}>
                              Services
                            </Typography>
                            <Typography variant="body2" sx={{ 
                              color: 'rgba(255, 255, 255, 0.7)',
                              fontSize: '0.8rem'
                            }}>
                              Solar Installation • Maintenance • Repair • Consultation
                            </Typography>
                          </Box>
                          
                          <Box sx={{ mb: 2 }}>
                            <Typography variant="subtitle2" sx={{ 
                              color: '#0ea5e9',
                              fontWeight: 'bold',
                              mb: 0.5,
                              fontSize: '0.85rem'
                            }}>
                              Support
                            </Typography>
                            <Typography variant="body2" sx={{ 
                              color: 'rgba(255, 255, 255, 0.7)',
                              fontSize: '0.8rem'
                            }}>
                              Customer Portal • Technician Login • Help Center
                            </Typography>
                          </Box>
                          
                          <Box>
                            <Typography variant="subtitle2" sx={{ 
                              color: '#0ea5e9',
                              fontWeight: 'bold',
                              mb: 0.5,
                              fontSize: '0.85rem'
                            }}>
                              Contact
                            </Typography>
                            <Typography variant="body2" sx={{ 
                              color: 'rgba(255, 255, 255, 0.7)',
                              fontSize: '0.8rem',
                              lineHeight: 1.6
                            }}>
                              📞 1800-123-SOLAR<br />
                              ✉️ info@solartechpro.com<br />
                              📍 Mardan, Pakistan
                            </Typography>
                          </Box>
                        </Box>
                      </motion.div>
                    </Grid>
                    
                  </Grid>
                </Grid>
                
              </Grid>
            </motion.div>
          </Box>
          
        </Box>
      </Box>
      
      <Footer />
    </Box>
  );
};

export default Dashboard;