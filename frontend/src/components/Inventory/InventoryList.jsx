// src/components/Inventory/InventoryList.jsx
import React, { useState, useEffect } from 'react';
import {
  Box, Grid, Typography, TextField, Button, Card, CardContent,
  Chip, IconButton, Menu, MenuItem, CircularProgress, Alert,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Dialog, DialogTitle, DialogContent, DialogActions
} from '@mui/material';
import {
  Add, MoreVert, Edit, Delete, Inventory as InventoryIcon,
  Warning, Search, FilterList
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import InventoryForm from './InventoryForm';

const InventoryList = () => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    category: 'all',
    lowStock: false
  });
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);

  // Fetch inventory
  const fetchInventory = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const queryParams = new URLSearchParams();
      
      if (filters.search) queryParams.append('search', filters.search);
      if (filters.category !== 'all') queryParams.append('category', filters.category);
      if (filters.lowStock) queryParams.append('lowStock', 'true');

      const response = await fetch(`http://localhost:5000/api/inventory?${queryParams}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to fetch inventory');
      
      const data = await response.json();
      setInventory(data);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, [filters]);

  const handleMenuOpen = (event, item) => {
    setAnchorEl(event.currentTarget);
    setSelectedItem(item);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedItem(null);
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setShowForm(true);
    handleMenuClose();
  };

  const handleDelete = async (item) => {
    if (window.confirm(`Are you sure you want to delete "${item.name}"?`)) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:5000/api/inventory/${item._id}`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) throw new Error('Failed to delete item');
        
        fetchInventory();
      } catch (err) {
        setError(err.message);
      }
    }
    handleMenuClose();
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingItem(null);
    fetchInventory();
  };

  const getCategoryColor = (category) => {
    const colors = {
      'Solar Panels': '#0ea5e9',
      'Inverters': '#10b981',
      'Batteries': '#f59e0b',
      'Mounting Structures': '#8b5cf6',
      'Accessories': '#ef4444',
      'Other': '#6b7280'
    };
    return colors[category] || '#6b7280';
  };

  const getStockStatus = (quantity, minStockLevel) => {
    if (quantity === 0) return { status: 'Out of Stock', color: 'error' };
    if (quantity <= minStockLevel) return { status: 'Low Stock', color: 'warning' };
    return { status: 'In Stock', color: 'success' };
  };

  const lowStockCount = inventory.filter(item => item.quantity <= item.minStockLevel).length;
  const outOfStockCount = inventory.filter(item => item.quantity === 0).length;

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
            Inventory Management
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
            Manage your solar equipment stock ({inventory.length} items)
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
          Add Item
        </Button>
      </Box>

      {/* Stock Alerts */}
      {(lowStockCount > 0 || outOfStockCount > 0) && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Box sx={{ mb: 3 }}>
            {outOfStockCount > 0 && (
              <Alert severity="error" sx={{ mb: 1, background: 'rgba(239, 68, 68, 0.1)' }}>
                <Warning sx={{ mr: 1 }} />
                {outOfStockCount} items are out of stock
              </Alert>
            )}
            {lowStockCount > 0 && (
              <Alert severity="warning" sx={{ background: 'rgba(245, 158, 11, 0.1)' }}>
                <Warning sx={{ mr: 1 }} />
                {lowStockCount} items are running low on stock
              </Alert>
            )}
          </Box>
        </motion.div>
      )}

      {/* Filters */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card sx={{ background: 'rgba(255, 255, 255, 0.05)', mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Search inventory..."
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
              
              <Grid item xs={12} md={3}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  value={filters.category}
                  onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      color: 'white',
                      '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' },
                    }
                  }}
                >
                  <MenuItem value="all">All Categories</MenuItem>
                  <MenuItem value="Solar Panels">Solar Panels</MenuItem>
                  <MenuItem value="Inverters">Inverters</MenuItem>
                  <MenuItem value="Batteries">Batteries</MenuItem>
                  <MenuItem value="Mounting Structures">Mounting Structures</MenuItem>
                  <MenuItem value="Accessories">Accessories</MenuItem>
                  <MenuItem value="Other">Other</MenuItem>
                </TextField>
              </Grid>

              <Grid item xs={12} md={3}>
                <Button
                  fullWidth
                  variant={filters.lowStock ? "contained" : "outlined"}
                  onClick={() => setFilters({ ...filters, lowStock: !filters.lowStock })}
                  startIcon={<Warning />}
                  sx={{
                    borderColor: filters.lowStock ? '#f59e0b' : 'rgba(255, 255, 255, 0.3)',
                    background: filters.lowStock ? 'rgba(245, 158, 11, 0.2)' : 'transparent',
                    color: filters.lowStock ? '#f59e0b' : 'rgba(255, 255, 255, 0.7)'
                  }}
                >
                  Low Stock
                </Button>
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

      {/* Inventory Table */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Card sx={{ background: 'rgba(255, 255, 255, 0.05)' }}>
          <CardContent sx={{ p: 0 }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold', borderColor: 'rgba(255, 255, 255, 0.1)' }}>Item</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold', borderColor: 'rgba(255, 255, 255, 0.1)' }}>Category</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold', borderColor: 'rgba(255, 255, 255, 0.1)' }}>SKU</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold', borderColor: 'rgba(255, 255, 255, 0.1)' }}>Stock</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold', borderColor: 'rgba(255, 255, 255, 0.1)' }}>Cost Price</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold', borderColor: 'rgba(255, 255, 255, 0.1)' }}>Selling Price</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold', borderColor: 'rgba(255, 255, 255, 0.1)' }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {inventory.map((item) => {
                    const stockStatus = getStockStatus(item.quantity, item.minStockLevel);
                    return (
                      <TableRow key={item._id} hover>
                        <TableCell sx={{ color: 'white', borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <InventoryIcon sx={{ mr: 2, color: getCategoryColor(item.category) }} />
                            <Box>
                              <Typography variant="body1" fontWeight="bold">
                                {item.name}
                              </Typography>
                              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                                {item.brand} - {item.model}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell sx={{ color: 'white', borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                          <Chip 
                            label={item.category} 
                            size="small"
                            sx={{ 
                              background: getCategoryColor(item.category),
                              color: 'white',
                              fontWeight: 'bold'
                            }}
                          />
                        </TableCell>
                        <TableCell sx={{ color: 'rgba(255, 255, 255, 0.7)', borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                          {item.sku}
                        </TableCell>
                        <TableCell sx={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                          <Box>
                            <Typography variant="body1" sx={{ color: 'white', fontWeight: 'bold' }}>
                              {item.quantity} units
                            </Typography>
                            <Chip 
                              label={stockStatus.status} 
                              size="small"
                              color={stockStatus.color}
                              variant="outlined"
                            />
                          </Box>
                        </TableCell>
                        <TableCell sx={{ color: '#0ea5e9', fontWeight: 'bold', borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                          Rs. {item.costPrice.toLocaleString()}
                        </TableCell>
                        <TableCell sx={{ color: '#10b981', fontWeight: 'bold', borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                          Rs. {item.sellingPrice.toLocaleString()}
                        </TableCell>
                        <TableCell sx={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                          <IconButton onClick={(e) => handleMenuOpen(e, item)} sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                            <MoreVert />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>

            {inventory.length === 0 && (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <InventoryIcon sx={{ fontSize: 48, color: 'rgba(255, 255, 255, 0.3)', mb: 2 }} />
                <Typography variant="h6" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                  No inventory items found
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                  {filters.search || filters.category !== 'all' || filters.lowStock 
                    ? 'Try adjusting your filters' 
                    : 'Add your first inventory item to get started'
                  }
                </Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Inventory Form Modal */}
      <AnimatePresence>
        {showForm && (
          <InventoryForm
            item={editingItem}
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
        <MenuItem onClick={() => handleEdit(selectedItem)}>
          <Edit sx={{ mr: 1, color: '#0ea5e9' }} />
          Edit
        </MenuItem>
        <MenuItem onClick={() => handleDelete(selectedItem)}>
          <Delete sx={{ mr: 1, color: '#ef4444' }} />
          <Typography color="error">Delete</Typography>
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default InventoryList;