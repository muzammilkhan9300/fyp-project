// components/Projects/ProjectForm.jsx
import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
  Stepper,
  Step,
  StepLabel,
  Paper
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import { Close, Save, Info, Schedule, SolarPower, LocationOn, Notes } from '@mui/icons-material';

const ProjectForm = ({ project, open, onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    status: 'Planning',
    priority: 'Medium',
    lead: '',
    assignedTo: '',
    startDate: '',
    endDate: '',
    budget: '',
    actualCost: '',
    location: {
      address: '',
      city: '',
      state: '',
      zipCode: ''
    },
    systemSize: '',
    panelType: 'Not Specified',
    installerNotes: '',
    customerNotes: '',
    progress: 0
  });
  
  const [leads, setLeads] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState(0);

  // Form sections for stepper
  const formSections = [
    { label: 'Basic Info', icon: <Info /> },
    { label: 'Timeline & Budget', icon: <Schedule /> },
    { label: 'Solar System', icon: <SolarPower /> },
    { label: 'Location', icon: <LocationOn /> },
    { label: 'Notes', icon: <Notes /> }
  ];

  // Fetch leads and users for dropdowns
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        
        // Fetch leads
        const leadsResponse = await fetch('http://localhost:5000/api/leads', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const leadsData = await leadsResponse.json();
        setLeads(leadsData.filter(lead => !project || lead.status !== 'Converted'));

        // Fetch users
        const usersResponse = await fetch('http://localhost:5000/api/users', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const usersData = await usersResponse.json();
        setUsers(usersData);

      } catch (err) {
        setError('Failed to load form data');
      } finally {
        setLoading(false);
      }
    };

    if (open) {
      fetchData();
      if (project) {
        setFormData({
          ...project,
          startDate: project.startDate ? project.startDate.split('T')[0] : '',
          endDate: project.endDate ? project.endDate.split('T')[0] : ''
        });
      } else {
        setFormData({
          name: '',
          description: '',
          status: 'Planning',
          priority: 'Medium',
          lead: '',
          assignedTo: '',
          startDate: '',
          endDate: '',
          budget: '',
          actualCost: '',
          location: {
            address: '',
            city: '',
            state: '',
            zipCode: ''
          },
          systemSize: '',
          panelType: 'Not Specified',
          installerNotes: '',
          customerNotes: '',
          progress: 0
        });
      }
      setActiveTab(0); // Reset to first tab when opening
    }
  }, [open, project]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError('');
      
      const token = localStorage.getItem('token');
      const url = project 
        ? `http://localhost:5000/api/projects/${project._id}`
        : 'http://localhost:5000/api/projects';
      
      const method = project ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save project');
      }
      
      onClose(); // Close modal on success
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('location.')) {
      const field = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        location: {
          ...prev.location,
          [field]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const renderBasicInfoTab = () => (
  <Grid container spacing={3}>
    <Grid item xs={12} md={6}>
      <TextField
        fullWidth
        label="Project Name"
        name="name"
        value={formData.name}
        onChange={handleChange}
        required
        sx={textFieldStyles}
      />
    </Grid>

    <Grid item xs={12} md={6}>
      <FormControl fullWidth sx={formControlStyles}>
        <InputLabel shrink={!!formData.lead}>Lead</InputLabel>
        <Select
          name="lead"
          value={formData.lead}
          onChange={handleChange}
          required
          label="Lead"
          displayEmpty
          renderValue={formData.lead ? undefined : () => "Select a lead"}
        >
          <MenuItem value="" disabled>
            <em>Select a lead</em>
          </MenuItem>
          {leads.map(lead => (
            <MenuItem key={lead._id} value={lead._id}>
              {lead.name} - {lead.email}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Grid>

    <Grid item xs={12}>
      <TextField
        fullWidth
        multiline
        rows={3}
        label="Description"
        name="description"
        value={formData.description}
        onChange={handleChange}
        sx={textFieldStyles}
      />
    </Grid>

    <Grid item xs={12} md={4}>
      <FormControl fullWidth sx={formControlStyles}>
        <InputLabel shrink={!!formData.status}>Status</InputLabel>
        <Select
          name="status"
          value={formData.status}
          onChange={handleChange}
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

    <Grid item xs={12} md={4}>
      <FormControl fullWidth sx={formControlStyles}>
        <InputLabel shrink={!!formData.priority}>Priority</InputLabel>
        <Select
          name="priority"
          value={formData.priority}
          onChange={handleChange}
          label="Priority"
        >
          <MenuItem value="Low">Low</MenuItem>
          <MenuItem value="Medium">Medium</MenuItem>
          <MenuItem value="High">High</MenuItem>
          <MenuItem value="Urgent">Urgent</MenuItem>
        </Select>
      </FormControl>
    </Grid>

    <Grid item xs={12} md={4}>
      <FormControl fullWidth sx={formControlStyles}>
        <InputLabel shrink={!!formData.assignedTo}>Assigned To</InputLabel>
        <Select
          name="assignedTo"
          value={formData.assignedTo}
          onChange={handleChange}
          label="Assigned To"
          displayEmpty
          renderValue={formData.assignedTo ? undefined : () => "Unassigned"}
        >
          <MenuItem value="">
            <em>Unassigned</em>
          </MenuItem>
          {users.map(user => (
            <MenuItem key={user._id} value={user._id}>
              {user.name} ({user.role})
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Grid>
  </Grid>
);

  const renderTimelineBudgetTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <TextField
          fullWidth
          type="date"
          label="Start Date"
          name="startDate"
          value={formData.startDate}
          onChange={handleChange}
          InputLabelProps={{ shrink: true }}
          sx={textFieldStyles}
        />
      </Grid>

      <Grid item xs={12} md={6}>
        <TextField
          fullWidth
          type="date"
          label="End Date"
          name="endDate"
          value={formData.endDate}
          onChange={handleChange}
          InputLabelProps={{ shrink: true }}
          sx={textFieldStyles}
        />
      </Grid>

      <Grid item xs={12} md={4}>
        <TextField
          fullWidth
          type="number"
          label="Budget ($)"
          name="budget"
          value={formData.budget}
          onChange={handleChange}
          sx={textFieldStyles}
        />
      </Grid>

      <Grid item xs={12} md={4}>
        <TextField
          fullWidth
          type="number"
          label="Actual Cost ($)"
          name="actualCost"
          value={formData.actualCost}
          onChange={handleChange}
          sx={textFieldStyles}
        />
      </Grid>

      <Grid item xs={12} md={4}>
        <TextField
          fullWidth
          type="number"
          label="Progress (%)"
          name="progress"
          value={formData.progress}
          onChange={handleChange}
          InputProps={{ inputProps: { min: 0, max: 100 } }}
          sx={textFieldStyles}
        />
      </Grid>
    </Grid>
  );

  const renderSolarSystemTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <TextField
          fullWidth
          type="number"
          label="System Size (kW)"
          name="systemSize"
          value={formData.systemSize}
          onChange={handleChange}
          sx={textFieldStyles}
        />
      </Grid>

      <Grid item xs={12} md={6}>
        <FormControl fullWidth sx={formControlStyles}>
          <InputLabel>Panel Type</InputLabel>
          <Select
            name="panelType"
            value={formData.panelType}
            onChange={handleChange}
            label="Panel Type"
          >
            <MenuItem value="Monocrystalline">Monocrystalline</MenuItem>
            <MenuItem value="Polycrystalline">Polycrystalline</MenuItem>
            <MenuItem value="Thin-Film">Thin-Film</MenuItem>
            <MenuItem value="Not Specified">Not Specified</MenuItem>
          </Select>
        </FormControl>
      </Grid>
    </Grid>
  );

  const renderLocationTab = () => (
    <Grid container spacing={3}>
      {['address', 'city', 'state', 'zipCode'].map((field) => (
        <Grid item xs={12} md={6} key={field}>
          <TextField
            fullWidth
            label={field.charAt(0).toUpperCase() + field.slice(1)}
            name={`location.${field}`}
            value={formData.location[field]}
            onChange={handleChange}
            sx={textFieldStyles}
          />
        </Grid>
      ))}
    </Grid>
  );

  const renderNotesTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <TextField
          fullWidth
          multiline
          rows={4}
          label="Installer Notes"
          name="installerNotes"
          value={formData.installerNotes}
          onChange={handleChange}
          sx={textFieldStyles}
        />
      </Grid>

      <Grid item xs={12} md={6}>
        <TextField
          fullWidth
          multiline
          rows={4}
          label="Customer Notes"
          name="customerNotes"
          value={formData.customerNotes}
          onChange={handleChange}
          sx={textFieldStyles}
        />
      </Grid>
    </Grid>
  );

  const tabContent = [
    renderBasicInfoTab,
    renderTimelineBudgetTab,
    renderSolarSystemTab,
    renderLocationTab,
    renderNotesTab
  ];

  // Styles
  const textFieldStyles = {
    '& .MuiOutlinedInput-root': {
      color: 'white',
      '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' },
      '&:hover fieldset': { borderColor: 'rgba(255, 255, 255, 0.5)' },
    },
    '& .MuiInputLabel-root': { color: 'rgba(255, 255, 255, 0.7)' }
  };

  const formControlStyles = {
    '& .MuiOutlinedInput-root': {
      color: 'white',
      '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' },
    },
    '& .MuiInputLabel-root': { color: 'rgba(255, 255, 255, 0.7)' }
  };

  const tabStyles = {
    color: 'rgba(255, 255, 255, 0.7)',
    '&.Mui-selected': {
      color: '#0ea5e9',
      fontWeight: 'bold'
    }
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          background: 'rgba(15, 23, 42, 0.95)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          borderRadius: 2,
          minHeight: '600px'
        }
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
      >
        <DialogTitle sx={{ 
          color: 'white', 
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pb: 2
        }}>
          <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
            {project ? 'Edit Project' : 'Create New Project'}
          </Typography>
          <Button onClick={onClose} sx={{ color: 'rgba(255, 255, 255, 0.7)', minWidth: 'auto' }}>
            <Close />
          </Button>
        </DialogTitle>

        <form onSubmit={handleSubmit}>
          <DialogContent sx={{ p: 0 }}>
            {error && (
              <Box sx={{ px: 3, pt: 2 }}>
                <Alert severity="error" sx={{ background: 'rgba(239, 68, 68, 0.1)', color: 'white' }}>
                  {error}
                </Alert>
              </Box>
            )}

            {/* Stepper */}
            <Box sx={{ px: 3, pt: 2 }}>
              <Stepper activeStep={activeTab} alternativeLabel>
                {formSections.map((section, index) => (
                  <Step key={section.label}>
                    <StepLabel 
                      StepIconComponent={() => (
                        <Box
                          sx={{
                            width: 32,
                            height: 32,
                            borderRadius: '50%',
                            backgroundColor: activeTab >= index ? '#0ea5e9' : 'rgba(255, 255, 255, 0.1)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: activeTab >= index ? 'white' : 'rgba(255, 255, 255, 0.5)'
                          }}
                        >
                          {section.icon}
                        </Box>
                      )}
                    >
                      <Typography 
                        variant="body2" 
                        sx={{ 
                          color: activeTab >= index ? '#0ea5e9' : 'rgba(255, 255, 255, 0.5)',
                          fontWeight: activeTab >= index ? 'bold' : 'normal'
                        }}
                      >
                        {section.label}
                      </Typography>
                    </StepLabel>
                  </Step>
                ))}
              </Stepper>
            </Box>

            {/* Tabs */}
            <Box sx={{ borderBottom: 1, borderColor: 'rgba(255, 255, 255, 0.1)', px: 3 }}>
              <Tabs 
                value={activeTab} 
                onChange={(e, newValue) => setActiveTab(newValue)}
                variant="scrollable"
                scrollButtons="auto"
              >
                {formSections.map((section, index) => (
                  <Tab 
                    key={section.label}
                    label={section.label}
                    icon={section.icon}
                    iconPosition="start"
                    sx={tabStyles}
                  />
                ))}
              </Tabs>
            </Box>

            {/* Tab Content */}
            <Box sx={{ p: 3, minHeight: '400px' }}>
              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '300px' }}>
                  <CircularProgress sx={{ color: '#0ea5e9' }} />
                </Box>
              ) : (
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  {tabContent[activeTab]()}
                </motion.div>
              )}
            </Box>
          </DialogContent>

          <DialogActions sx={{ 
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            p: 3,
            gap: 2,
            justifyContent: 'space-between'
          }}>
            <Box>
              {activeTab > 0 && (
                <Button 
                  onClick={() => setActiveTab(activeTab - 1)}
                  sx={{ 
                    color: 'rgba(255, 255, 255, 0.7)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    mr: 2
                  }}
                >
                  Previous
                </Button>
              )}
              {activeTab < formSections.length - 1 && (
                <Button 
                  onClick={() => setActiveTab(activeTab + 1)}
                  variant="outlined"
                  sx={{ 
                    color: '#0ea5e9',
                    borderColor: '#0ea5e9'
                  }}
                >
                  Next
                </Button>
              )}
            </Box>

            <Box>
              <Button 
                onClick={onClose}
                sx={{ 
                  color: 'rgba(255, 255, 255, 0.7)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  mr: 2
                }}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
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
                {saving ? 'Saving...' : (project ? 'Update Project' : 'Create Project')}
              </Button>
            </Box>
          </DialogActions>
        </form>
      </motion.div>
    </Dialog>
  );
};

export default ProjectForm;