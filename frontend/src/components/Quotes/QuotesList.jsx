// src/components/Quotes/QuotesList.jsx
import React, { useState, useEffect } from 'react';
import {
  Box, Grid, Typography, TextField, Button, Card, CardContent,
  Chip, IconButton, Menu, MenuItem, CircularProgress, Alert,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Badge
} from '@mui/material';
import {
  Add, MoreVert, Edit, Delete, Send, Visibility,
  Search, FilterList, PictureAsPdf
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import QuoteForm from './QuoteForm';

const QuotesList = () => {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingQuote, setEditingQuote] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    status: 'all'
  });
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedQuote, setSelectedQuote] = useState(null);

  // Fetch quotes
  const fetchQuotes = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const queryParams = new URLSearchParams();
      
      if (filters.search) queryParams.append('search', filters.search);
      if (filters.status !== 'all') queryParams.append('status', filters.status);

      const response = await fetch(`http://localhost:5000/api/quotes?${queryParams}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to fetch quotes');
      
      const data = await response.json();
      setQuotes(data);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotes();
  }, [filters]);

  const handleMenuOpen = (event, quote) => {
    setAnchorEl(event.currentTarget);
    setSelectedQuote(quote);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedQuote(null);
  };

  const handleEdit = (quote) => {
    setEditingQuote(quote);
    setShowForm(true);
    handleMenuClose();
  };

  const handleDelete = async (quote) => {
    if (window.confirm(`Are you sure you want to delete quote "${quote.quoteNumber}"?`)) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:5000/api/quotes/${quote._id}`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) throw new Error('Failed to delete quote');
        
        fetchQuotes();
      } catch (err) {
        setError(err.message);
      }
    }
    handleMenuClose();
  };

  const handleSendQuote = async (quote) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/quotes/${quote._id}/send`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to send quote');
      
      const result = await response.json();
      alert(result.message);
      fetchQuotes();
    } catch (err) {
      setError(err.message);
    }
    handleMenuClose();
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingQuote(null);
    fetchQuotes();
  };

  const getStatusColor = (status) => {
    const colors = {
      draft: 'default',
      sent: 'primary',
      accepted: 'success',
      rejected: 'error',
      expired: 'warning'
    };
    return colors[status] || 'default';
  };

  const getStatusCount = (status) => {
    return quotes.filter(quote => quote.status === status).length;
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR'
    }).format(amount);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <CircularProgress sx={{ color: '#0ea5e9' }} />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold', mb: 1 }}>
            Quotes & Proposals
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
            Manage customer quotes and proposals ({quotes.length} quotes)
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setShowForm(true)}
          sx={{
            background: 'linear-gradient(135deg, #0ea5e9 0%, #3b82f6 100%)',
            borderRadius: 2,
            px: 3,
            py: 1,
            fontWeight: 'bold',
          }}
        >
          New Quote
        </Button>
      </Box>

      {/* Status Overview */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card sx={{ background: 'rgba(255, 255, 255, 0.05)', mb: 3 }}>
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={6} md={2.4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Badge badgeContent={getStatusCount('draft')} color="default" sx={{ mb: 1 }}>
                    <Chip label="Draft" color="default" variant="outlined" />
                  </Badge>
                  <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                    Draft
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={6} md={2.4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Badge badgeContent={getStatusCount('sent')} color="primary" sx={{ mb: 1 }}>
                    <Chip label="Sent" color="primary" variant="outlined" />
                  </Badge>
                  <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                    Sent
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={6} md={2.4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Badge badgeContent={getStatusCount('accepted')} color="success" sx={{ mb: 1 }}>
                    <Chip label="Accepted" color="success" variant="outlined" />
                  </Badge>
                  <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                    Accepted
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={6} md={2.4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Badge badgeContent={getStatusCount('rejected')} color="error" sx={{ mb: 1 }}>
                    <Chip label="Rejected" color="error" variant="outlined" />
                  </Badge>
                  <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                    Rejected
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={6} md={2.4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Badge badgeContent={getStatusCount('expired')} color="warning" sx={{ mb: 1 }}>
                    <Chip label="Expired" color="warning" variant="outlined" />
                  </Badge>
                  <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                    Expired
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </motion.div>

      {/* Filters */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card sx={{ background: 'rgba(255, 255, 255, 0.05)', mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Search quotes..."
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  InputProps={{
                    startAdornment: <Search sx={{ color: 'rgba(255, 255, 255, 0.5)', mr: 1 }} />
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      color: 'white',
                      '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' },
                    }
                  }}
                />
              </Grid>
              
              <Grid item xs={12} md={4}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      color: 'white',
                      '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' },
                    }
                  }}
                >
                  <MenuItem value="all">All Status</MenuItem>
                  <MenuItem value="draft">Draft</MenuItem>
                  <MenuItem value="sent">Sent</MenuItem>
                  <MenuItem value="accepted">Accepted</MenuItem>
                  <MenuItem value="rejected">Rejected</MenuItem>
                  <MenuItem value="expired">Expired</MenuItem>
                </TextField>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </motion.div>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 2, background: 'rgba(239, 68, 68, 0.1)' }}>
          {error}
        </Alert>
      )}

      {/* Quotes Table */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Card sx={{ background: 'rgba(255, 255, 255, 0.05)' }}>
          <CardContent sx={{ p: 0 }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold', borderColor: 'rgba(255, 255, 255, 0.1)' }}>Quote #</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold', borderColor: 'rgba(255, 255, 255, 0.1)' }}>Customer</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold', borderColor: 'rgba(255, 255, 255, 0.1)' }}>System Size</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold', borderColor: 'rgba(255, 255, 255, 0.1)' }}>Amount</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold', borderColor: 'rgba(255, 255, 255, 0.1)' }}>Status</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold', borderColor: 'rgba(255, 255, 255, 0.1)' }}>Date</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold', borderColor: 'rgba(255, 255, 255, 0.1)' }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {quotes.map((quote) => (
                    <TableRow key={quote._id} hover>
                      <TableCell sx={{ color: '#0ea5e9', fontWeight: 'bold', borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                        {quote.quoteNumber}
                      </TableCell>
                      <TableCell sx={{ color: 'white', borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                        <Box>
                          <Typography variant="body1" fontWeight="bold">
                            {quote.customer.name}
                          </Typography>
                          <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                            {quote.customer.email}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ color: 'white', borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                        {quote.systemSize} kW
                      </TableCell>
                      <TableCell sx={{ color: '#10b981', fontWeight: 'bold', borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                        {formatCurrency(quote.totalAmount)}
                      </TableCell>
                      <TableCell sx={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                        <Chip 
                          label={quote.status.toUpperCase()} 
                          color={getStatusColor(quote.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell sx={{ color: 'rgba(255, 255, 255, 0.7)', borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                        {new Date(quote.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell sx={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                        <IconButton onClick={(e) => handleMenuOpen(e, quote)} sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                          <MoreVert />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            {quotes.length === 0 && (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="h6" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                  No quotes found
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                  {filters.search || filters.status !== 'all' 
                    ? 'Try adjusting your filters' 
                    : 'Create your first quote to get started'
                  }
                </Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Quote Form Modal */}
      <AnimatePresence>
        {showForm && (
          <QuoteForm
            quote={editingQuote}
            open={showForm}
            onClose={handleFormClose}
          />
        )}
      </AnimatePresence>

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: {
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
          },
        }}
      >
        <MenuItem onClick={() => handleEdit(selectedQuote)}>
          <Edit sx={{ mr: 1, color: '#0ea5e9' }} />
          Edit
        </MenuItem>
        <MenuItem onClick={() => handleSendQuote(selectedQuote)}>
          <Send sx={{ mr: 1, color: '#10b981' }} />
          Send to Customer
        </MenuItem>
        <MenuItem>
          <PictureAsPdf sx={{ mr: 1, color: '#ef4444' }} />
          Export PDF
        </MenuItem>
        <MenuItem onClick={() => handleDelete(selectedQuote)}>
          <Delete sx={{ mr: 1, color: '#ef4444' }} />
          <Typography color="error">Delete</Typography>
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default QuotesList;