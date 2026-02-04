import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Grid,
  Alert,
  CircularProgress
} from '@mui/material';
import { Close } from '@mui/icons-material';
import { motion } from 'framer-motion';

const LeadForm = ({ open, onClose, lead, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    status: 'New',
    source: 'Website',
    notes: '',
    assignedTo: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Initialize form with lead data when editing
  useEffect(() => {
    if (lead) {
      setFormData({
        name: lead.name || '',
        email: lead.email || '',
        phone: lead.phone || '',
        status: lead.status || 'New',
        source: lead.source || 'Website',
        notes: lead.notes || '',
        assignedTo: lead.assignedTo || ''
      });
    } else {
      // Reset form when creating new lead
      setFormData({
        name: '',
        email: '',
        phone: '',
        status: 'New',
        source: 'Website',
        notes: '',
        assignedTo: ''
      });
    }
    setErrors({});
    setSubmitError('');
  }, [lead, open]);

  const validateForm = () => {
    const newErrors = {};

    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Phone validation
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (formData.phone.trim().length < 10) {
      newErrors.phone = 'Phone number must be at least 10 digits';
    }

    // Status validation
    if (!formData.status) {
      newErrors.status = 'Status is required';
    }

    // Source validation
    if (!formData.source) {
      newErrors.source = 'Source is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setSubmitError('');

    try {
      await onSubmit(formData);
      onClose();
    } catch (error) {
      console.error('Form submission error:', error);
      setSubmitError(error.message || 'Failed to save lead. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
    
    // Clear submit error when user makes changes
    if (submitError) {
      setSubmitError('');
    }
  };

  const handleClose = () => {
    setErrors({});
    setSubmitError('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <Paper sx={{ 
          background: 'rgba(30, 41, 59, 0.95)', 
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          borderRadius: 2
        }}>
          <DialogTitle sx={{ 
            color: 'white', 
            borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            pb: 2
          }}>
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              {lead ? 'Edit Lead' : 'Add New Lead'}
            </Typography>
            <IconButton 
              onClick={handleClose} 
              sx={{ color: 'rgba(255, 255, 255, 0.7)' }}
              disabled={loading}
            >
              <Close />
            </IconButton>
          </DialogTitle>

          <DialogContent sx={{ pt: 3 }}>
            {/* Submit Error Alert */}
            {submitError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {submitError}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit}>
              <Grid container spacing={2}>
                {/* Name Field */}
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Name"
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    error={!!errors.name}
                    helperText={errors.name}
                    disabled={loading}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        color: 'white',
                        '& fieldset': { 
                          borderColor: errors.name ? '#EF4444' : 'rgba(255, 255, 255, 0.3)' 
                        },
                        '&:hover fieldset': { 
                          borderColor: errors.name ? '#EF4444' : '#0ea5e9' 
                        },
                        '&.Mui-focused fieldset': { 
                          borderColor: errors.name ? '#EF4444' : '#0ea5e9' 
                        }
                      },
                      '& .MuiFormHelperText-root': {
                        color: errors.name ? '#EF4444' : 'rgba(255, 255, 255, 0.5)'
                      }
                    }}
                  />
                </Grid>
                
                {/* Email Field */}
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    error={!!errors.email}
                    helperText={errors.email}
                    disabled={loading}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        color: 'white',
                        '& fieldset': { 
                          borderColor: errors.email ? '#EF4444' : 'rgba(255, 255, 255, 0.3)' 
                        }
                      },
                      '& .MuiFormHelperText-root': {
                        color: errors.email ? '#EF4444' : 'rgba(255, 255, 255, 0.5)'
                      }
                    }}
                  />
                </Grid>

                {/* Phone Field */}
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Phone"
                    value={formData.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    error={!!errors.phone}
                    helperText={errors.phone}
                    disabled={loading}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        color: 'white',
                        '& fieldset': { 
                          borderColor: errors.phone ? '#EF4444' : 'rgba(255, 255, 255, 0.3)' 
                        }
                      },
                      '& .MuiFormHelperText-root': {
                        color: errors.phone ? '#EF4444' : 'rgba(255, 255, 255, 0.5)'
                      }
                    }}
                  />
                </Grid>

                {/* Status Field */}
                <Grid item xs={12} md={6}>
                  <TextField
                    select
                    fullWidth
                    label="Status"
                    value={formData.status}
                    onChange={(e) => handleChange('status', e.target.value)}
                    error={!!errors.status}
                    helperText={errors.status}
                    disabled={loading}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        color: 'white',
                        '& fieldset': { 
                          borderColor: errors.status ? '#EF4444' : 'rgba(255, 255, 255, 0.3)' 
                        }
                      },
                      '& .MuiFormHelperText-root': {
                        color: errors.status ? '#EF4444' : 'rgba(255, 255, 255, 0.5)'
                      }
                    }}
                  >
                    <MenuItem value="New">New</MenuItem>
                    <MenuItem value="Contacted">Contacted</MenuItem>
                    <MenuItem value="Qualified">Qualified</MenuItem>
                    <MenuItem value="Cancelled">Cancelled</MenuItem>
                    <MenuItem value="Converted">Converted</MenuItem>
                  </TextField>
                </Grid>

                {/* Source Field */}
                <Grid item xs={12} md={6}>
                  <TextField
                    select
                    fullWidth
                    label="Source"
                    value={formData.source}
                    onChange={(e) => handleChange('source', e.target.value)}
                    error={!!errors.source}
                    helperText={errors.source}
                    disabled={loading}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        color: 'white',
                        '& fieldset': { 
                          borderColor: errors.source ? '#EF4444' : 'rgba(255, 255, 255, 0.3)' 
                        }
                      },
                      '& .MuiFormHelperText-root': {
                        color: errors.source ? '#EF4444' : 'rgba(255, 255, 255, 0.5)'
                      }
                    }}
                  >
                    <MenuItem value="Website">Website</MenuItem>
                    <MenuItem value="Android App">Android App</MenuItem>
                    <MenuItem value="Referral">Referral</MenuItem>
                    <MenuItem value="Social Media">Social Media</MenuItem>
                  </TextField>
                </Grid>

                {/* Notes Field */}
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    label="Notes"
                    value={formData.notes}
                    onChange={(e) => handleChange('notes', e.target.value)}
                    disabled={loading}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        color: 'white',
                        '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' }
                      }
                    }}
                  />
                </Grid>
              </Grid>
            </Box>
          </DialogContent>

          <DialogActions sx={{ p: 3, borderTop: '1px solid rgba(255, 255, 255, 0.2)' }}>
            <Button 
              onClick={handleClose} 
              sx={{ color: 'rgba(255, 255, 255, 0.7)' }}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button 
              variant="contained" 
              onClick={handleSubmit}
              disabled={loading}
              sx={{
                background: 'linear-gradient(45deg, #0ea5e9, #22d3ee)',
                '&:hover:not(:disabled)': {
                  background: 'linear-gradient(45deg, #0284c7, #0ea5e9)'
                },
                '&:disabled': {
                  background: 'rgba(255, 255, 255, 0.2)',
                  color: 'rgba(255, 255, 255, 0.5)'
                },
                minWidth: 120
              }}
            >
              {loading ? (
                <CircularProgress size={24} sx={{ color: 'white' }} />
              ) : (
                lead ? 'Update Lead' : 'Create Lead'
              )}
            </Button>
          </DialogActions>
        </Paper>
      </motion.div>
    </Dialog>
  );
};

export default LeadForm;