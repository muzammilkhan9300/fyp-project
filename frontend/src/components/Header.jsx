import React from 'react';
import { 
  Box, 
  Typography, 
  IconButton, 
  Badge, 
  Avatar,
  Tooltip
} from '@mui/material';
import { motion } from 'framer-motion';
import {
  Notifications as NotificationsIcon,
  Email as EmailIcon,
  Settings as SettingsIcon,
  Person as PersonIcon,
  Logout as LogoutIcon,
  Menu as MenuIcon
} from '@mui/icons-material';

const Header = ({ onLogout, onMenuToggle, isMobile }) => {
  return (
    <motion.div
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, type: "spring" }}
    >
      <Box
        sx={{
          p: { xs: 1.5, sm: 2 },
          background: 'rgba(30, 41, 59, 0.5)',
          backdropFilter: 'blur(15px)',
          borderBottom: '1px solid rgba(14, 165, 233, 0.2)',
          boxShadow: '0 4px 20px rgba(14, 165, 233, 0.1)',
        }}
      >
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          gap: 2
        }}>
          {/* Left Side - Menu Button and Title */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 } }}>
            {/* Menu Button - Only on mobile */}
            {isMobile && (
              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                <IconButton
                  onClick={onMenuToggle}
                  sx={{
                    color: '#0ea5e9',
                    background: 'rgba(14, 165, 233, 0.1)',
                    border: '1px solid rgba(14, 165, 233, 0.2)',
                    '&:hover': {
                      background: 'rgba(14, 165, 233, 0.2)',
                      boxShadow: '0 0 15px rgba(14, 165, 233, 0.4)'
                    }
                  }}
                >
                  <MenuIcon />
                </IconButton>
              </motion.div>
            )}

            {/* Page Title */}
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <Typography
                variant={isMobile ? "h6" : "h4"}
                sx={{
                  fontWeight: 'bold',
                  background: 'linear-gradient(45deg, #0ea5e9, #22d3ee)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  textShadow: '0 0 15px rgba(14, 165, 233, 0.4)',
                  lineHeight: isMobile ? 1.2 : 1.5
                }}
              >
                Dashboard Overview
              </Typography>
              {!isMobile && (
                <Typography variant="body2" sx={{ 
                  color: 'rgba(255, 255, 255, 0.6)',
                  textShadow: '0 0 5px rgba(14, 165, 233, 0.2)',
                  fontSize: { xs: '0.75rem', sm: '0.875rem' }
                }}>
                  Manage your solar energy business operations
                </Typography>
              )}
            </motion.div>
          </Box>

          {/* Right Side Icons */}
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: { xs: 0.5, sm: 1, md: 1.5 } 
          }}>
            {/* Notification Icon - Hidden on mobile */}
            {!isMobile && (
              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                <Tooltip title="Notifications">
                  <IconButton
                    sx={{
                      color: '#0ea5e9',
                      background: 'rgba(14, 165, 233, 0.1)',
                      border: '1px solid rgba(14, 165, 233, 0.2)',
                      '&:hover': {
                        background: 'rgba(14, 165, 233, 0.2)',
                        boxShadow: '0 0 15px rgba(14, 165, 233, 0.4)'
                      }
                    }}
                  >
                    <Badge badgeContent={3} color="error">
                      <NotificationsIcon />
                    </Badge>
                  </IconButton>
                </Tooltip>
              </motion.div>
            )}

            {/* Messages Icon - Hidden on mobile */}
            {!isMobile && (
              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                <Tooltip title="Messages">
                  <IconButton
                    sx={{
                      color: '#22d3ee',
                      background: 'rgba(34, 211, 238, 0.1)',
                      border: '1px solid rgba(34, 211, 238, 0.2)',
                      '&:hover': {
                        background: 'rgba(34, 211, 238, 0.2)',
                        boxShadow: '0 0 15px rgba(34, 211, 238, 0.4)'
                      }
                    }}
                  >
                    <Badge badgeContent={7} color="error">
                      <EmailIcon />
                    </Badge>
                  </IconButton>
                </Tooltip>
              </motion.div>
            )}

            {/* Settings Icon - Hidden on mobile */}
            {!isMobile && (
              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                <Tooltip title="Settings">
                  <IconButton
                    sx={{
                      color: '#38bdf8',
                      background: 'rgba(56, 189, 248, 0.1)',
                      border: '1px solid rgba(56, 189, 248, 0.2)',
                      '&:hover': {
                        background: 'rgba(56, 189, 248, 0.2)',
                        boxShadow: '0 0 15px rgba(56, 189, 248, 0.4)'
                      }
                    }}
                  >
                    <SettingsIcon />
                  </IconButton>
                </Tooltip>
              </motion.div>
            )}

            {/* Mobile Notification Badge */}
            {isMobile && (
              <Badge badgeContent={3} color="error">
                <NotificationsIcon sx={{ color: 'rgba(255, 255, 255, 0.6)' }} />
              </Badge>
            )}

            {/* User Profile */}
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Tooltip title={isMobile ? "" : "Admin Profile"}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: { xs: 0.5, sm: 1 },
                    p: { xs: 0.5, sm: 1 },
                    borderRadius: '12px',
                    background: 'rgba(14, 165, 233, 0.1)',
                    border: '1px solid rgba(14, 165, 233, 0.2)',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    minWidth: 'auto',
                    '&:hover': {
                      background: 'rgba(14, 165, 233, 0.2)',
                      boxShadow: '0 0 20px rgba(14, 165, 233, 0.3)'
                    }
                  }}
                >
                  <Avatar
                    sx={{
                      width: { xs: 28, sm: 32 },
                      height: { xs: 28, sm: 32 },
                      bgcolor: '#0ea5e9',
                      boxShadow: '0 0 10px rgba(14, 165, 233, 0.5)'
                    }}
                  >
                    <PersonIcon />
                  </Avatar>
                  
                  {!isMobile && (
                    <>
                      <Typography variant="body2" sx={{ 
                        color: 'white', 
                        fontWeight: '500'
                      }}>
                        Admin
                      </Typography>
                      <IconButton 
                        size="small" 
                        onClick={onLogout}
                        sx={{ color: 'rgba(255, 255, 255, 0.7)' }}
                      >
                        <LogoutIcon />
                      </IconButton>
                    </>
                  )}
                  
                  {isMobile && (
                    <IconButton 
                      size="small" 
                      onClick={onLogout}
                      sx={{ color: 'rgba(255, 255, 255, 0.7)' }}
                    >
                      <LogoutIcon fontSize="small" />
                    </IconButton>
                  )}
                </Box>
              </Tooltip>
            </motion.div>
          </Box>
        </Box>
      </Box>
    </motion.div>
  );
};

export default Header;


