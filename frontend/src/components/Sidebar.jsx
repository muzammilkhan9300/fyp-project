import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import InventoryIcon from '@mui/icons-material/Inventory';
import ReceiptIcon from '@mui/icons-material/Receipt';
import PaymentIcon from '@mui/icons-material/Payment';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import { 
  Box, List, ListItem, ListItemIcon, ListItemText, Typography, 
  IconButton, Drawer
} from '@mui/material';
import { motion } from 'framer-motion';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Build as BuildIcon,
  Description as DescriptionIcon,
  SolarPower,
  Close as CloseIcon,
  Assignment,
  TrendingUp,
  Settings,
  Group // ADD THIS IMPORT FOR USERS ICON
} from '@mui/icons-material';

const Sidebar = ({ mobileOpen, onDrawerToggle, isMobile }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/admin/dashboard' },
    { text: 'Leads', icon: <PeopleIcon />, path: '/admin/leads' },
    { text: 'Projects', icon: <Assignment />, path: '/admin/projects' },
    { text: 'Inventory', icon: <InventoryIcon />, path: '/admin/inventory' }, // ADDED INVENTORY
    { text: 'Quotes', icon: <ReceiptIcon />, path: '/admin/quotes' }, // ADDED QUOTES
    { text: 'Payments', icon: <PaymentIcon />, path: '/admin/payments' },
    //  { text: 'Invoices', icon: <ReceiptLongIcon />, path: '/admin/invoices' },
    { text: 'Users', icon: <Group />, path: '/admin/users' },
];

  const handleNavigation = (path) => {
    navigate(path);
    if (isMobile) {
      onDrawerToggle(); // Close sidebar on mobile after navigation
    }
  };

  const sidebarContent = (
    <Box
      sx={{
        width: { xs: 250, md: 280 },
        height: '100vh',
        background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',
        borderRight: '1px solid rgba(14, 165, 233, 0.2)',
        boxShadow: '0 0 20px rgba(14, 165, 233, 0.1)',
        p: 2,
        overflowY: 'auto'
      }}
    >
      {/* Logo Section */}
      <Box sx={{ p: 2, borderBottom: '1px solid rgba(14, 165, 233, 0.2)' }}>
        <Box className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            >
              <SolarPower sx={{ fontSize: 32, color: '#0ea5e9' }} />
            </motion.div>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 'bold',
                background: 'linear-gradient(45deg, #0ea5e9, #22d3ee)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              SolarTechPro
            </Typography>
          </div>
          {isMobile && (
            <IconButton 
              onClick={onDrawerToggle} 
              sx={{ 
                color: '#0ea5e9',
                display: { xs: 'flex', md: 'none' }
              }}
            >
              <CloseIcon />
            </IconButton>
          )}
        </Box>
        <Typography variant="body2" sx={{ 
          color: 'rgba(255, 255, 255, 0.6)', 
          mt: 1 
        }}>
          Admin Dashboard
        </Typography>
      </Box>

      {/* Navigation Menu */}
      <List sx={{ mt: 2 }}>
        {menuItems.map((item, index) => (
          <motion.div
            key={item.text}
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: index * 0.1 }}
          >
            <ListItem
              button
              onClick={() => handleNavigation(item.path)}
              selected={location.pathname === item.path}
              sx={{
                mb: 1,
                borderRadius: '12px',
                background: location.pathname === item.path 
                  ? 'linear-gradient(45deg, rgba(14, 165, 233, 0.2), rgba(34, 211, 238, 0.15))' 
                  : 'rgba(255, 255, 255, 0.05)',
                border: location.pathname === item.path
                  ? '1px solid rgba(14, 165, 233, 0.4)'
                  : '1px solid rgba(14, 165, 233, 0.1)',
                '&:hover': {
                  background: 'linear-gradient(45deg, rgba(14, 165, 233, 0.15), rgba(34, 211, 238, 0.1))',
                  boxShadow: '0 0 20px rgba(14, 165, 233, 0.4)',
                },
                '&.Mui-selected': {
                  background: 'linear-gradient(45deg, rgba(14, 165, 233, 0.2), rgba(34, 211, 238, 0.15))',
                  border: '1px solid rgba(14, 165, 233, 0.4)',
                }
              }}
            >
              <ListItemIcon sx={{ 
                color: location.pathname === item.path ? '#0ea5e9' : 'rgba(255, 255, 255, 0.7)', 
                minWidth: '40px' 
              }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText 
                primary={item.text} 
                sx={{ 
                  color: location.pathname === item.path ? '#0ea5e9' : 'white',
                  '& .MuiTypography-root': {
                    fontWeight: location.pathname === item.path ? 'bold' : 'normal'
                  }
                }} 
              />
            </ListItem>
          </motion.div>
        ))}
      </List>
    </Box>
  );

  if (isMobile) {
    return (
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: 250,
            background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',
          },
        }}
      >
        {sidebarContent}
      </Drawer>
    );
  }

  return sidebarContent;
};

export default Sidebar;