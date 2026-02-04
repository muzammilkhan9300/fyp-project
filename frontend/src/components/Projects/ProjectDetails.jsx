// components/Projects/ProjectDetails.jsx
import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Typography,
  Paper,
  Chip,
  Button,
  LinearProgress,
  Divider,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  IconButton
} from '@mui/material';
import {
  Edit,
  ArrowBack,
  CalendarToday,
  AttachMoney,
  LocationOn,
  SolarPower,
  Person,
  Description,
  Timeline,
  Assignment,
  Delete,
  Save,
  Close,
  Warning
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';

const ProjectDetails = () => {
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState(0);
  const [editMode, setEditMode] = useState(false);
  const [editData, setEditData] = useState({});
  const [saving, setSaving] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    fetchProject();
  }, [id]);

  const fetchProject = async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/projects/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) throw new Error('Failed to fetch project');
      
      const data = await response.json();
      setProject(data);
      setEditData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'Planning': '#3B82F6',
      'In Progress': '#F59E0B',
      'On Hold': '#6B7280',
      'Completed': '#10B981',
      'Cancelled': '#EF4444'
    };
    return colors[status] || '#6B7280';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      'Low': '#10B981',
      'Medium': '#F59E0B',
      'High': '#EF4444',
      'Urgent': '#DC2626'
    };
    return colors[priority] || '#6B7280';
  };

  const formatDate = (date) => {
    return date ? new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }) : 'Not set';
  };

  const formatCurrency = (amount) => {
    return amount ? `$${amount.toLocaleString()}` : 'Not set';
  };

  const validateField = (name, value) => {
    const errors = {};
    
    switch (name) {
      case 'name':
        if (!value || value.trim().length === 0) {
          errors.name = 'Project name is required';
        } else if (value.trim().length < 2) {
          errors.name = 'Project name must be at least 2 characters';
        }
        break;
      
      case 'progress':
        if (value < 0 || value > 100) {
          errors.progress = 'Progress must be between 0 and 100';
        }
        break;
      
      case 'budget':
        if (value && value < 0) {
          errors.budget = 'Budget cannot be negative';
        }
        break;
      
      case 'actualCost':
        if (value && value < 0) {
          errors.actualCost = 'Actual cost cannot be negative';
        }
        break;
      
      default:
        break;
    }
    
    return errors;
  };

  const handleEdit = () => {
    setEditMode(true);
    setEditData({ ...project });
    setFormErrors({});
  };

  const handleCancelEdit = () => {
    setEditMode(false);
    setEditData({ ...project });
    setFormErrors({});
  };

  const handleEditChange = (field, value) => {
    setEditData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error when user starts typing
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: '' }));
    }

    // Validate field in real-time
    const fieldErrors = validateField(field, value);
    setFormErrors(prev => ({ ...prev, ...fieldErrors }));
  };

  const handleSaveEdit = async () => {
    // Validate all fields
    const errors = {};
    const fieldsToValidate = ['name', 'progress', 'budget', 'actualCost'];
    
    fieldsToValidate.forEach(field => {
      const fieldErrors = validateField(field, editData[field]);
      Object.assign(errors, fieldErrors);
    });

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      setSaving(true);
      setError('');
      const token = localStorage.getItem('token');
      
      const response = await fetch(`http://localhost:5000/api/projects/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update project');
      }

      const updatedProject = await response.json();
      setProject(updatedProject);
      setEditMode(false);
      setFormErrors({});
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:5000/api/projects/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (!response.ok) throw new Error('Failed to delete project');

        navigate('/projects');
      } catch (err) {
        setError(err.message);
      }
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <CircularProgress sx={{ color: '#0ea5e9' }} />
      </Box>
    );
  }

  if (error && !project) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error" sx={{ mb: 2, background: 'rgba(239, 68, 68, 0.1)', color: 'white' }}>
          {error}
        </Alert>
        <Button 
          startIcon={<ArrowBack />} 
          onClick={() => navigate('/projects')}
          sx={{ color: '#0ea5e9' }}
        >
          Back to Projects
        </Button>
      </Box>
    );
  }

  if (!project) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h6" sx={{ color: 'white', mb: 2 }}>
          Project not found
        </Typography>
        <Button 
          startIcon={<ArrowBack />} 
          onClick={() => navigate('/projects')}
          sx={{ color: '#0ea5e9' }}
        >
          Back to Projects
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4, flexWrap: 'wrap', gap: 2 }}>
          <Box sx={{ flex: 1, minWidth: '300px' }}>
            <Button 
              startIcon={<ArrowBack />} 
              onClick={() => navigate('/projects')}
              sx={{ color: '#0ea5e9', mb: 2 }}
            >
              Back to Projects
            </Button>
            <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold', mb: 1 }}>
              {project.name}
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
              {project.description}
            </Typography>
          </Box>
          
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button
              variant="outlined"
              startIcon={<Delete />}
              onClick={handleDelete}
              sx={{
                color: '#ef4444',
                borderColor: '#ef4444',
                '&:hover': {
                  borderColor: '#dc2626',
                  backgroundColor: 'rgba(239, 68, 68, 0.1)'
                }
              }}
            >
              Delete
            </Button>
            <Button
              variant="contained"
              startIcon={<Edit />}
              onClick={handleEdit}
              sx={{
                background: 'linear-gradient(135deg, #0ea5e9 0%, #3b82f6 100%)',
                borderRadius: 2,
                px: 3,
                fontWeight: 'bold',
                '&:hover': {
                  background: 'linear-gradient(135deg, #0284c7 0%, #2563eb 100%)'
                }
              }}
            >
              Edit Project
            </Button>
          </Box>
        </Box>

        {/* Status and Priority Chips */}
        <Box sx={{ display: 'flex', gap: 2, mb: 4, flexWrap: 'wrap' }}>
          <Chip
            label={project.status}
            sx={{
              backgroundColor: `${getStatusColor(project.status)}20`,
              color: getStatusColor(project.status),
              fontWeight: 'bold',
              fontSize: '1rem',
              padding: '8px 16px',
              border: `1px solid ${getStatusColor(project.status)}40`
            }}
          />
          <Chip
            label={project.priority}
            variant="outlined"
            sx={{
              color: getPriorityColor(project.priority),
              borderColor: getPriorityColor(project.priority),
              fontWeight: 'bold',
              fontSize: '1rem',
              padding: '8px 16px'
            }}
          />
        </Box>

        {/* Progress Bar */}
        <Box sx={{ mb: 4 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="h6" sx={{ color: 'white' }}>
              Project Progress
            </Typography>
            <Typography variant="h6" sx={{ color: '#0ea5e9', fontWeight: 'bold' }}>
              {project.progress}%
            </Typography>
          </Box>
          <LinearProgress 
            variant="determinate" 
            value={project.progress}
            sx={{
              height: 10,
              borderRadius: 5,
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              '& .MuiLinearProgress-bar': {
                backgroundColor: getStatusColor(project.status),
                borderRadius: 5
              }
            }}
          />
        </Box>
      </motion.div>

      {/* Edit Dialog */}
      <Dialog 
        open={editMode} 
        onClose={handleCancelEdit}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: 2
          }
        }}
      >
        <DialogTitle sx={{ 
          color: 'white', 
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
            Edit Project
          </Typography>
          <IconButton onClick={handleCancelEdit} sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
            <Close />
          </IconButton>
        </DialogTitle>
        
        <DialogContent sx={{ p: 3 }}>
          {error && (
            <Alert severity="error" sx={{ mb: 2, background: 'rgba(239, 68, 68, 0.1)', color: 'white' }}>
              {error}
            </Alert>
          )}
          
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Project Name *"
                value={editData.name || ''}
                onChange={(e) => handleEditChange('name', e.target.value)}
                error={!!formErrors.name}
                helperText={formErrors.name}
                sx={{
                  '& .MuiOutlinedInput-root': { 
                    color: 'white',
                    '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' }
                  },
                  '& .MuiInputLabel-root': { color: 'rgba(255, 255, 255, 0.7)' }
                }}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Description"
                value={editData.description || ''}
                onChange={(e) => handleEditChange('description', e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': { 
                    color: 'white',
                    '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' }
                  },
                  '& .MuiInputLabel-root': { color: 'rgba(255, 255, 255, 0.7)' }
                }}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth sx={{
                '& .MuiOutlinedInput-root': { 
                  color: 'white',
                  '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' }
                },
                '& .MuiInputLabel-root': { color: 'rgba(255, 255, 255, 0.7)' }
              }}>
                <InputLabel>Status</InputLabel>
                <Select
                  value={editData.status || 'Planning'}
                  onChange={(e) => handleEditChange('status', e.target.value)}
                  label="Status"
                >
                  <MenuItem value="Planning">Planning</MenuItem>
                  <MenuItem value="In Progress">In Progress</MenuItem>
                  <MenuItem value="On Hold">On Hold</MenuItem>
                  <MenuItem value="Completed">Completed</MenuItem>
                  <MenuItem value="Cancelled">Cancelled</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth sx={{
                '& .MuiOutlinedInput-root': { 
                  color: 'white',
                  '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' }
                },
                '& .MuiInputLabel-root': { color: 'rgba(255, 255, 255, 0.7)' }
              }}>
                <InputLabel>Priority</InputLabel>
                <Select
                  value={editData.priority || 'Medium'}
                  onChange={(e) => handleEditChange('priority', e.target.value)}
                  label="Priority"
                >
                  <MenuItem value="Low">Low</MenuItem>
                  <MenuItem value="Medium">Medium</MenuItem>
                  <MenuItem value="High">High</MenuItem>
                  <MenuItem value="Urgent">Urgent</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Progress (%)"
                value={editData.progress || 0}
                onChange={(e) => handleEditChange('progress', parseInt(e.target.value) || 0)}
                error={!!formErrors.progress}
                helperText={formErrors.progress}
                InputProps={{ inputProps: { min: 0, max: 100 } }}
                sx={{
                  '& .MuiOutlinedInput-root': { 
                    color: 'white',
                    '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' }
                  },
                  '& .MuiInputLabel-root': { color: 'rgba(255, 255, 255, 0.7)' }
                }}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Budget ($)"
                value={editData.budget || ''}
                onChange={(e) => handleEditChange('budget', parseFloat(e.target.value) || '')}
                error={!!formErrors.budget}
                helperText={formErrors.budget}
                sx={{
                  '& .MuiOutlinedInput-root': { 
                    color: 'white',
                    '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' }
                  },
                  '& .MuiInputLabel-root': { color: 'rgba(255, 255, 255, 0.7)' }
                }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        
        <DialogActions sx={{ 
          borderTop: '1px solid rgba(255, 255, 255, 0.1)', 
          p: 3,
          gap: 2
        }}>
          <Button 
            onClick={handleCancelEdit}
            sx={{ 
              color: 'rgba(255, 255, 255, 0.7)',
              border: '1px solid rgba(255, 255, 255, 0.3)'
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleSaveEdit}
            variant="contained"
            startIcon={saving ? <CircularProgress size={20} sx={{ color: 'white' }} /> : <Save />}
            disabled={saving}
            sx={{
              background: 'linear-gradient(135deg, #0ea5e9 0%, #3b82f6 100%)',
              borderRadius: 2,
              px: 3,
              fontWeight: 'bold',
              '&:hover': {
                background: 'linear-gradient(135deg, #0284c7 0%, #2563eb 100%)'
              }
            }}
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Error Alert */}
      {error && !editMode && (
        <Alert severity="error" sx={{ mb: 2, background: 'rgba(239, 68, 68, 0.1)', color: 'white' }}>
          {error}
        </Alert>
      )}

      {/* Tabs Section */}
      <Paper sx={{ 
        background: 'rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: 2,
        mb: 3
      }}>
        <Tabs 
          value={activeTab} 
          onChange={(e, newValue) => setActiveTab(newValue)}
          sx={{
            '& .MuiTab-root': { 
              color: 'rgba(255, 255, 255, 0.7)',
              fontSize: '0.9rem',
              fontWeight: '500'
            },
            '& .Mui-selected': { 
              color: '#0ea5e9',
              fontWeight: 'bold'
            }
          }}
        >
          <Tab label="Overview" />
          <Tab label="Timeline" />
          <Tab label="Financials" />
          <Tab label="System Details" />
          <Tab label="Notes" />
        </Tabs>

        <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.1)' }} />

        <Box sx={{ p: 3 }}>
          {activeTab === 0 && <OverviewTab project={project} formatDate={formatDate} formatCurrency={formatCurrency} />}
          {activeTab === 1 && <TimelineTab project={project} formatDate={formatDate} />}
          {activeTab === 2 && <FinancialsTab project={project} formatCurrency={formatCurrency} />}
          {activeTab === 3 && <SystemDetailsTab project={project} />}
          {activeTab === 4 && <NotesTab project={project} />}
        </Box>
      </Paper>
    </Box>
  );
};

// Tab Components
const OverviewTab = ({ project, formatDate, formatCurrency }) => (
  <Grid container spacing={3}>
    <Grid item xs={12} md={6}>
      <Card sx={{ 
        background: 'rgba(255, 255, 255, 0.05)', 
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: 2
      }}>
        <CardContent>
          <Typography variant="h6" sx={{ color: '#0ea5e9', mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
            <CalendarToday /> Project Timeline
          </Typography>
          <List>
            <ListItem>
              <ListItemIcon><CalendarToday sx={{ color: '#0ea5e9' }} /></ListItemIcon>
              <ListItemText 
                primary="Start Date" 
                secondary={formatDate(project.startDate)} 
                secondaryTypographyProps={{ sx: { color: 'rgba(255, 255, 255, 0.7)' } }}
              />
            </ListItem>
            <ListItem>
              <ListItemIcon><CalendarToday sx={{ color: '#0ea5e9' }} /></ListItemIcon>
              <ListItemText 
                primary="End Date" 
                secondary={formatDate(project.endDate)} 
                secondaryTypographyProps={{ sx: { color: 'rgba(255, 255, 255, 0.7)' } }}
              />
            </ListItem>
          </List>
        </CardContent>
      </Card>
    </Grid>

    <Grid item xs={12} md={6}>
      <Card sx={{ 
        background: 'rgba(255, 255, 255, 0.05)', 
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: 2
      }}>
        <CardContent>
          <Typography variant="h6" sx={{ color: '#0ea5e9', mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
            <AttachMoney /> Financial Summary
          </Typography>
          <List>
            <ListItem>
              <ListItemIcon><AttachMoney sx={{ color: '#0ea5e9' }} /></ListItemIcon>
              <ListItemText 
                primary="Budget" 
                secondary={formatCurrency(project.budget)} 
                secondaryTypographyProps={{ sx: { color: 'rgba(255, 255, 255, 0.7)' } }}
              />
            </ListItem>
            <ListItem>
              <ListItemIcon><AttachMoney sx={{ color: '#0ea5e9' }} /></ListItemIcon>
              <ListItemText 
                primary="Actual Cost" 
                secondary={formatCurrency(project.actualCost)} 
                secondaryTypographyProps={{ sx: { color: 'rgba(255, 255, 255, 0.7)' } }}
              />
            </ListItem>
          </List>
        </CardContent>
      </Card>
    </Grid>

    <Grid item xs={12} md={6}>
      <Card sx={{ 
        background: 'rgba(255, 255, 255, 0.05)', 
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: 2
      }}>
        <CardContent>
          <Typography variant="h6" sx={{ color: '#0ea5e9', mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
            <LocationOn /> Location
          </Typography>
          <List>
            <ListItem>
              <ListItemText 
                primary="Address" 
                secondary={project.location?.address || 'Not specified'} 
                secondaryTypographyProps={{ sx: { color: 'rgba(255, 255, 255, 0.7)' } }}
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="City/State" 
                secondary={project.location?.city && project.location?.state ? 
                  `${project.location.city}, ${project.location.state}` : 'Not specified'} 
                secondaryTypographyProps={{ sx: { color: 'rgba(255, 255, 255, 0.7)' } }}
              />
            </ListItem>
          </List>
        </CardContent>
      </Card>
    </Grid>

    <Grid item xs={12} md={6}>
      <Card sx={{ 
        background: 'rgba(255, 255, 255, 0.05)', 
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: 2
      }}>
        <CardContent>
          <Typography variant="h6" sx={{ color: '#0ea5e9', mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
            <Person /> Team
          </Typography>
          <List>
            <ListItem>
              <ListItemIcon><Assignment sx={{ color: '#0ea5e9' }} /></ListItemIcon>
              <ListItemText 
                primary="Assigned To" 
                secondary={project.assignedTo?.name || 'Unassigned'} 
                secondaryTypographyProps={{ sx: { color: 'rgba(255, 255, 255, 0.7)' } }}
              />
            </ListItem>
            <ListItem>
              <ListItemIcon><Person sx={{ color: '#0ea5e9' }} /></ListItemIcon>
              <ListItemText 
                primary="Lead Contact" 
                secondary={project.lead?.name || 'No lead associated'} 
                secondaryTypographyProps={{ sx: { color: 'rgba(255, 255, 255, 0.7)' } }}
              />
            </ListItem>
          </List>
        </CardContent>
      </Card>
    </Grid>
  </Grid>
);

const TimelineTab = ({ project, formatDate }) => (
  <Box>
    <Typography variant="h6" sx={{ color: 'white', mb: 3 }}>Project Timeline</Typography>
    <Box sx={{ textAlign: 'center', py: 4, background: 'rgba(255, 255, 255, 0.02)', borderRadius: 2 }}>
      <Timeline sx={{ fontSize: 48, color: '#0ea5e9', mb: 2 }} />
      <Typography variant="h6" sx={{ color: 'rgba(255, 255, 255, 0.7)', mb: 1 }}>
        Timeline Feature
      </Typography>
      <Typography sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
        Advanced timeline with milestones coming in the next update
      </Typography>
    </Box>
  </Box>
);

const FinancialsTab = ({ project, formatCurrency }) => (
  <Grid container spacing={3}>
    <Grid item xs={12} md={6}>
      <Card sx={{ 
        background: 'rgba(255, 255, 255, 0.05)', 
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: 2
      }}>
        <CardContent>
          <Typography variant="h6" sx={{ color: '#0ea5e9', mb: 2 }}>Budget Details</Typography>
          <Box sx={{ spaceY: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>Allocated Budget:</Typography>
              <Typography sx={{ color: 'white', fontWeight: 'bold' }}>{formatCurrency(project.budget)}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>Actual Cost:</Typography>
              <Typography sx={{ color: 'white', fontWeight: 'bold' }}>{formatCurrency(project.actualCost)}</Typography>
            </Box>
            <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.1)' }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>Difference:</Typography>
              <Typography sx={{ 
                color: project.budget && project.actualCost ? 
                  (project.actualCost <= project.budget ? '#10B981' : '#EF4444') : 'white',
                fontWeight: 'bold'
              }}>
                {project.budget && project.actualCost ? formatCurrency(project.budget - project.actualCost) : 'N/A'}
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Grid>
  </Grid>
);

const SystemDetailsTab = ({ project }) => (
  <Grid container spacing={3}>
    <Grid item xs={12} md={6}>
      <Card sx={{ 
        background: 'rgba(255, 255, 255, 0.05)', 
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: 2
      }}>
        <CardContent>
          <Typography variant="h6" sx={{ color: '#0ea5e9', mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
            <SolarPower /> System Specifications
          </Typography>
          <List>
            <ListItem>
              <ListItemText 
                primary="System Size" 
                secondary={project.systemSize ? `${project.systemSize} kW` : 'Not specified'} 
                secondaryTypographyProps={{ sx: { color: 'rgba(255, 255, 255, 0.7)' } }}
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="Panel Type" 
                secondary={project.panelType} 
                secondaryTypographyProps={{ sx: { color: 'rgba(255, 255, 255, 0.7)' } }}
              />
            </ListItem>
          </List>
        </CardContent>
      </Card>
    </Grid>
  </Grid>
);

const NotesTab = ({ project }) => (
  <Grid container spacing={3}>
    <Grid item xs={12} md={6}>
      <Card sx={{ 
        background: 'rgba(255, 255, 255, 0.05)', 
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: 2
      }}>
        <CardContent>
          <Typography variant="h6" sx={{ color: '#0ea5e9', mb: 2 }}>Installer Notes</Typography>
          <Typography sx={{ 
            color: 'rgba(255, 255, 255, 0.7)', 
            fontStyle: project.installerNotes ? 'normal' : 'italic',
            lineHeight: 1.6
          }}>
            {project.installerNotes || 'No installer notes added yet.'}
          </Typography>
        </CardContent>
      </Card>
    </Grid>
    <Grid item xs={12} md={6}>
      <Card sx={{ 
        background: 'rgba(255, 255, 255, 0.05)', 
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: 2
      }}>
        <CardContent>
          <Typography variant="h6" sx={{ color: '#0ea5e9', mb: 2 }}>Customer Notes</Typography>
          <Typography sx={{ 
            color: 'rgba(255, 255, 255, 0.7)', 
            fontStyle: project.customerNotes ? 'normal' : 'italic',
            lineHeight: 1.6
          }}>
            {project.customerNotes || 'No customer notes added yet.'}
          </Typography>
        </CardContent>
      </Card>
    </Grid>
  </Grid>
);

export default ProjectDetails;