// components/Users/UserCard.jsx
import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Avatar,
  IconButton
} from '@mui/material';
import { Email, Phone, Badge, MoreVert } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const UserCard = ({ user, onEdit, onMenuOpen }) => {
  const navigate = useNavigate();

  const getRoleColor = (role) => {
    const colors = {
      'admin': '#EF4444',
      'sales': '#3B82F6',
      'technician': '#10B981',
      'customer': '#8B5CF6'
    };
    return colors[role] || '#6B7280';
  };

  const getStatusColor = (status) => {
    const colors = {
      'active': '#10B981',
      'inactive': '#6B7280',
      'suspended': '#EF4444'
    };
    return colors[status] || '#6B7280';
  };

  const formatDate = (date) => {
    return date ? new Date(date).toLocaleDateString() : 'Never';
  };

  const handleCardClick = () => {
    navigate(`/admin/users/${user._id}`);
  };

  const handleMenuClick = (e) => {
    e.stopPropagation();
    if (onMenuOpen) {
      onMenuOpen(e, user);
    }
  };

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
    >
      <Card sx={{
        background: 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        borderRadius: 2,
        height: '100%',
        transition: 'all 0.3s ease',
        cursor: 'pointer',
        '&:hover': {
          borderColor: getRoleColor(user.role),
          boxShadow: `0 8px 32px ${getRoleColor(user.role)}20`
        }
      }}
      onClick={handleCardClick}
      >
        <CardContent sx={{ p: 2.5 }}>
          {/* Header */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
              <Avatar
                sx={{
                  width: 60,
                  height: 60,
                  bgcolor: getRoleColor(user.role),
                  fontSize: '1.5rem',
                  fontWeight: 'bold',
                  border: `2px solid ${getRoleColor(user.role)}40`
                }}
              >
                {user.profileImage ? (
                  <img 
                    src={user.profileImage} 
                    alt={user.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
                  />
                ) : (
                  user.name.charAt(0).toUpperCase()
                )}
              </Avatar>
              
              <Box sx={{ flex: 1 }}>
                <Typography variant="h6" sx={{ color: 'white', fontWeight: 'bold', mb: 0.5 }}>
                  {user.name}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                  <Chip
                    label={user.role.toUpperCase()}
                    size="small"
                    sx={{
                      backgroundColor: `${getRoleColor(user.role)}20`,
                      color: getRoleColor(user.role),
                      fontWeight: 'bold',
                      border: `1px solid ${getRoleColor(user.role)}40`
                    }}
                  />
                  <Chip
                    label={user.status.toUpperCase()}
                    size="small"
                    variant="outlined"
                    sx={{
                      color: getStatusColor(user.status),
                      borderColor: getStatusColor(user.status),
                      fontWeight: 'bold'
                    }}
                  />
                </Box>
              </Box>
            </Box>
            
            <IconButton 
              size="small" 
              sx={{ color: '#0ea5e9' }}
              onClick={handleMenuClick}
            >
              <MoreVert />
            </IconButton>
          </Box>

          {/* Contact Info */}
          <Box sx={{ spaceY: 1.5, mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Email sx={{ fontSize: 16, color: '#0ea5e9' }} />
              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                {user.email}
              </Typography>
            </Box>
            
            {user.phone && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Phone sx={{ fontSize: 16, color: '#0ea5e9' }} />
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                  {user.phone}
                </Typography>
              </Box>
            )}
            
            {user.department && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Badge sx={{ fontSize: 16, color: '#0ea5e9' }} />
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                  {user.department}
                </Typography>
              </Box>
            )}
          </Box>

          {/* Additional Info */}
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'space-between',
            alignItems: 'center',
            mt: 2, 
            pt: 2, 
            borderTop: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <Box>
              <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)', display: 'block' }}>
                Member since
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                {formatDate(user.createdAt)}
              </Typography>
            </Box>
            
            <Box sx={{ textAlign: 'right' }}>
              <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)', display: 'block' }}>
                Last login
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                {formatDate(user.lastLogin)}
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default UserCard;