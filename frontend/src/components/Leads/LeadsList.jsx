import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  TextField,
  InputAdornment,
  Avatar,
  Grid,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  CircularProgress,
  Alert,
  Menu,
  MenuItem
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Search,
  FilterList,
  Download,
  Phone,
  Email,
  Refresh
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import LeadForm from './LeadForm';
import { useAuth } from '../../contexts/AuthContext';

const LeadsList = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [leadToDelete, setLeadToDelete] = useState(null);
  const [filterMenuAnchor, setFilterMenuAnchor] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const { currentUser } = useAuth();

  // Fetch leads from backend
  const fetchLeads = async () => {
  try {
    setLoading(true);
    setError('');
    const token = localStorage.getItem('token');
    
    console.log('🔍 Frontend: Token exists?', !!token);
    console.log('🔍 Frontend: Token:', token ? token.substring(0, 20) + '...' : 'None');

    if (!token) {
      setError('No authentication token found. Please login again.');
      setLoading(false);
      navigate('/login');
      return;
    }

    const response = await fetch('/api/leads', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });

    console.log('🔍 Frontend: Response status:', response.status);
    
    if (response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setError('Session expired. Please login again.');
      navigate('/login');
      return;
    }

    if (!response.ok) {
      const errorText = await response.text();
      console.error('🔍 Frontend: Response error:', errorText);
      throw new Error(`Server error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    console.log('✅ Frontend: Leads data received:', data);
    setLeads(data);
    
  } catch (error) {
    console.error('❌ Frontend: Error fetching leads:', error);
    setError(error.message || 'Failed to load leads. Please try again.');
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchLeads();
  }, []);

  // Create new lead
  const handleCreateLead = async (leadData) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(leadData)
      });

      if (!response.ok) {
        throw new Error('Failed to create lead');
      }

      await fetchLeads();
      setFormOpen(false);
      
    } catch (error) {
      console.error('Error creating lead:', error);
      setError('Failed to create lead. Please try again.');
    }
  };

  // Update lead
  const handleEditLead = async (leadData) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/leads/${editingLead._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(leadData)
      });

      // Handle 401 Unauthorized
      if (response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setError('Session expired. Please login again.');
      return;
    }

      if (!response.ok) {
        throw new Error('Failed to update lead');
      }

      await fetchLeads();
      setEditingLead(null);
      setFormOpen(false);
      
    } catch (error) {
      console.error('Error updating lead:', error);
      setError('Failed to update lead. Please try again.');
    }
  };

  // Delete lead
  const handleDeleteLead = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/leads/${leadToDelete._id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete lead');
      }

      await fetchLeads();
      setDeleteConfirmOpen(false);
      setLeadToDelete(null);
      
    } catch (error) {
      console.error('Error deleting lead:', error);
      setError('Failed to delete lead. Please try again.');
    }
  };

  // Filter and search functions
  const filteredLeads = leads.filter(lead => {
    const matchesSearch = 
      lead.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.phone?.includes(searchTerm) ||
      lead.status?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = statusFilter === 'All' || lead.status === statusFilter;
    
    return matchesSearch && matchesFilter;
  });

  

  const getStatusColor = (status) => {
    const colors = {
      'New': '#3B82F6',
      'Contacted': '#F59E0B',
      'Qualified': '#10B981',
      'Cancelled': '#EF4444',
      'Converted': '#8B5CF6'
    };
    return colors[status] || '#6B7280';
  };

  const getSourceColor = (source) => {
    const colors = {
      'Website': '#0ea5e9',
      'Android App': '#22d3ee',
      'Referral': '#10b981',
      'Social Media': '#f59e0b'
    };
    return colors[source] || '#6b7280';
  };

  const statusCounts = {
    'All': leads.length,
    'New': leads.filter(lead => lead.status === 'New').length,
    'Contacted': leads.filter(lead => lead.status === 'Contacted').length,
    'Qualified': leads.filter(lead => lead.status === 'Qualified').length,
    'Cancelled': leads.filter(lead => lead.status === 'Cancelled').length,
    'Converted': leads.filter(lead => lead.status === 'Converted').length
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        >
          <CircularProgress sx={{ color: '#0ea5e9' }} />
        </motion.div>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Header Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
          <Typography variant="h4" sx={{ 
            color: 'white',
            background: 'linear-gradient(45deg, #0ea5e9, #22d3ee)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontWeight: 'bold'
          }}>
            Leads Management
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={fetchLeads}
              sx={{
                color: '#0ea5e9',
                borderColor: 'rgba(14, 165, 233, 0.3)',
                '&:hover': {
                  borderColor: '#0ea5e9',
                  background: 'rgba(14, 165, 233, 0.1)'
                }
              }}
            >
              Refresh
            </Button>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setFormOpen(true)}
              sx={{
                background: 'linear-gradient(45deg, #0ea5e9, #22d3ee)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #0284c7, #0ea5e9)',
                  boxShadow: '0 0 20px rgba(14, 165, 233, 0.4)'
                },
                fontWeight: 'bold'
              }}
            >
              Add New Lead
            </Button>
          </Box>
        </Box>
      </motion.div>

      {/* Stats Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {Object.entries(statusCounts).map(([status, count], index) => (
          <Grid item xs={12} sm={6} md={2} key={status}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card sx={{
                background: 'rgba(255, 255, 255, 0.1)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: 2,
                textAlign: 'center',
                cursor: status !== 'All' ? 'pointer' : 'default',
                transition: 'all 0.3s ease',
                '&:hover': status !== 'All' ? {
                  transform: 'translateY(-2px)',
                  boxShadow: `0 0 20px ${getStatusColor(status)}20`,
                  borderColor: getStatusColor(status)
                } : {}
              }}
              onClick={() => status !== 'All' && setStatusFilter(status)}
              >
                <CardContent>
                  <Typography variant="h4" sx={{ 
                    color: status === 'All' ? '#0ea5e9' : getStatusColor(status),
                    fontWeight: 'bold',
                    mb: 1
                  }}>
                    {count}
                  </Typography>
                  <Typography variant="body2" sx={{ 
                    color: 'rgba(255, 255, 255, 0.8)',
                    fontWeight: statusFilter === status ? 'bold' : 'normal'
                  }}>
                    {status}
                  </Typography>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
        ))}
      </Grid>

      {/* Search and Filter Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <Paper sx={{ 
          p: 2, 
          mb: 3, 
          background: 'rgba(255, 255, 255, 0.1)', 
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          borderRadius: 2
        }}>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
            <TextField
              placeholder="Search leads by name, email, phone, or status..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ color: '#0ea5e9' }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                flex: 1,
                minWidth: 300,
                '& .MuiOutlinedInput-root': {
                  color: 'white',
                  '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' },
                  '&:hover fieldset': { borderColor: '#0ea5e9' },
                  '&.Mui-focused fieldset': { borderColor: '#0ea5e9' }
                }
              }}
            />
            
            <Button
              variant="outlined"
              startIcon={<FilterList />}
              onClick={(e) => setFilterMenuAnchor(e.currentTarget)}
              sx={{
                color: '#0ea5e9',
                borderColor: 'rgba(14, 165, 233, 0.3)',
                '&:hover': {
                  borderColor: '#0ea5e9',
                  background: 'rgba(14, 165, 233, 0.1)'
                }
              }}
            >
              Filter: {statusFilter}
            </Button>

            <Button
              variant="outlined"
              startIcon={<Download />}
              sx={{
                color: '#10b981',
                borderColor: 'rgba(16, 185, 129, 0.3)',
                '&:hover': {
                  borderColor: '#10b981',
                  background: 'rgba(16, 185, 129, 0.1)'
                }
              }}
            >
              Export
            </Button>
          </Box>
        </Paper>
      </motion.div>

      {/* Leads Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <TableContainer component={Paper} sx={{ 
          background: 'rgba(255, 255, 255, 0.1)', 
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          borderRadius: 2,
          maxHeight: '60vh',
          overflow: 'auto'
        }}>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell sx={{ color: '#0ea5e9', fontWeight: 'bold', fontSize: '1rem', background: 'rgba(30, 41, 59, 0.8)' }}>Lead</TableCell>
                <TableCell sx={{ color: '#0ea5e9', fontWeight: 'bold', fontSize: '1rem', background: 'rgba(30, 41, 59, 0.8)' }}>Contact</TableCell>
                <TableCell sx={{ color: '#0ea5e9', fontWeight: 'bold', fontSize: '1rem', background: 'rgba(30, 41, 59, 0.8)' }}>Status</TableCell>
                <TableCell sx={{ color: '#0ea5e9', fontWeight: 'bold', fontSize: '1rem', background: 'rgba(30, 41, 59, 0.8)' }}>Source</TableCell>
                <TableCell sx={{ color: '#0ea5e9', fontWeight: 'bold', fontSize: '1rem', background: 'rgba(30, 41, 59, 0.8)' }}>Date Created</TableCell>
                <TableCell sx={{ color: '#0ea5e9', fontWeight: 'bold', fontSize: '1rem', background: 'rgba(30, 41, 59, 0.8)' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredLeads.map((lead) => (
                <TableRow
                  key={lead._id}
                  sx={{
                    '&:hover': {
                      background: 'rgba(14, 165, 233, 0.05)'
                    }
                  }}
                >
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar sx={{ 
                        bgcolor: getStatusColor(lead.status), 
                        width: 40, 
                        height: 40,
                        fontWeight: 'bold'
                      }}>
                        {lead.name?.charAt(0)?.toUpperCase() || 'L'}
                      </Avatar>
                      <Box>
                        <Typography sx={{ color: 'white', fontWeight: 'bold' }}>
                          {lead.name || 'Unnamed Lead'}
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                          {lead.notes || 'No notes available'}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <Email sx={{ fontSize: 16, color: '#0ea5e9' }} />
                        <Typography sx={{ color: 'white', fontSize: '0.9rem' }}>
                          {lead.email || 'No email'}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Phone sx={{ fontSize: 16, color: '#0ea5e9' }} />
                        <Typography sx={{ color: 'white', fontSize: '0.9rem' }}>
                          {lead.phone || 'No phone'}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={lead.status || 'Unknown'}
                      size="small"
                      sx={{
                        backgroundColor: `${getStatusColor(lead.status)}20`,
                        color: getStatusColor(lead.status),
                        fontWeight: 'bold',
                        border: `1px solid ${getStatusColor(lead.status)}40`
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={lead.source || 'Unknown'}
                      size="small"
                      variant="outlined"
                      sx={{
                        color: getSourceColor(lead.source),
                        borderColor: getSourceColor(lead.source),
                        fontWeight: 'bold'
                      }}
                    />
                  </TableCell>
                  <TableCell sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                    {lead.createdAt ? new Date(lead.createdAt).toLocaleDateString() : 'N/A'}
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <IconButton 
                        size="small" 
                        sx={{ color: '#0ea5e9' }}
                        onClick={() => {
                          setEditingLead(lead);
                          setFormOpen(true);
                        }}
                      >
                        <Edit />
                      </IconButton>
                      <IconButton 
                        size="small" 
                        sx={{ color: '#EF4444' }}
                        onClick={() => {
                          setLeadToDelete(lead);
                          setDeleteConfirmOpen(true);
                        }}
                      >
                        <Delete />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {filteredLeads.length === 0 && !loading && (
            <Box sx={{ textAlign: 'center', py: 6 }}>
              <Typography sx={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '1.2rem', mb: 2 }}>
                {searchTerm || statusFilter !== 'All' 
                  ? 'No leads found matching your criteria' 
                  : 'No leads found in the system'
                }
              </Typography>
              {(!searchTerm && statusFilter === 'All') && (
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={() => setFormOpen(true)}
                  sx={{
                    background: 'linear-gradient(45deg, #0ea5e9, #22d3ee)',
                    '&:hover': {
                      background: 'linear-gradient(45deg, #0284c7, #0ea5e9)'
                    }
                  }}
                >
                  Create Your First Lead
                </Button>
              )}
            </Box>
          )}
        </TableContainer>
      </motion.div>

      {/* Lead Form Dialog */}
      <LeadForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingLead(null);
        }}
        lead={editingLead}
        onSubmit={editingLead ? handleEditLead : handleCreateLead}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog 
        open={deleteConfirmOpen} 
        onClose={() => setDeleteConfirmOpen(false)}
        PaperProps={{
          sx: {
            background: 'rgba(30, 41, 59, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.2)'
          }
        }}
      >
        <DialogTitle sx={{ color: 'white' }}>Confirm Delete</DialogTitle>
        <DialogContent sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
          Are you sure you want to delete lead: <strong>{leadToDelete?.name}</strong>?
          <br />
          This action cannot be undone.
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => setDeleteConfirmOpen(false)}
            sx={{ color: 'rgba(255, 255, 255, 0.7)' }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleDeleteLead} 
            color="error"
            variant="contained"
          >
            Delete Lead
          </Button>
        </DialogActions>
      </Dialog>

      {/* Filter Menu */}
      <Menu
        anchorEl={filterMenuAnchor}
        open={Boolean(filterMenuAnchor)}
        onClose={() => setFilterMenuAnchor(null)}
        PaperProps={{
          sx: {
            background: 'rgba(30, 41, 59, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            mt: 1
          }
        }}
      >
        <MenuItem 
          onClick={() => {
            setStatusFilter('All');
            setFilterMenuAnchor(null);
          }}
          sx={{ color: statusFilter === 'All' ? '#0ea5e9' : 'white' }}
        >
          All Statuses
        </MenuItem>
        <MenuItem 
          onClick={() => {
            setStatusFilter('New');
            setFilterMenuAnchor(null);
          }}
          sx={{ color: statusFilter === 'New' ? '#0ea5e9' : 'white' }}
        >
          New
        </MenuItem>
        <MenuItem 
          onClick={() => {
            setStatusFilter('Contacted');
            setFilterMenuAnchor(null);
          }}
          sx={{ color: statusFilter === 'Contacted' ? '#0ea5e9' : 'white' }}
        >
          Contacted
        </MenuItem>
        <MenuItem 
          onClick={() => {
            setStatusFilter('Qualified');
            setFilterMenuAnchor(null);
          }}
          sx={{ color: statusFilter === 'Qualified' ? '#0ea5e9' : 'white' }}
        >
          Qualified
        </MenuItem>
        <MenuItem 
          onClick={() => {
            setStatusFilter('Cancelled');
            setFilterMenuAnchor(null);
          }}
          sx={{ color: statusFilter === 'Cancelled' ? '#0ea5e9' : 'white' }}
        >
          Cancelled
        </MenuItem>
        <MenuItem 
          onClick={() => {
            setStatusFilter('Converted');
            setFilterMenuAnchor(null);
          }}
          sx={{ color: statusFilter === 'Converted' ? '#0ea5e9' : 'white' }}
        >
          Converted
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default LeadsList;