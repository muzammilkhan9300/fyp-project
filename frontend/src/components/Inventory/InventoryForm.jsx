// src/components/Inventory/InventoryForm.jsx
import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Typography,
  Chip,
  Box,
  Alert,
  CircularProgress
} from '@mui/material';
import { motion } from 'framer-motion';
import { Close, Save } from '@mui/icons-material';

const InventoryForm = ({ item, open, onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    category: 'Solar Panels',
    description: '',
    brand: '',
    model: '',
    specifications: {
      capacity: '',
      efficiency: '',
      warranty: '',
      dimensions: ''
    },
    costPrice: '',
    sellingPrice: '',
    quantity: '',
    minStockLevel: 5,
    supplier: {
      name: '',
      contact: '',
      email: ''
    }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Pre-fill form when editing
  useEffect(() => {
    if (item) {
      setFormData({
        name: item.name || '',
        category: item.category || 'Solar Panels',
        description: item.description || '',
        brand: item.brand || '',
        model: item.model || '',
        specifications: item.specifications || {
          capacity: '',
          efficiency: '',
          warranty: '',
          dimensions: ''
        },
        costPrice: item.costPrice || '',
        sellingPrice: item.sellingPrice || '',
        quantity: item.quantity || '',
        minStockLevel: item.minStockLevel || 5,
        supplier: item.supplier || {
          name: '',
          contact: '',
          email: ''
        }
      });
    } else {
      // Reset form for new item
      setFormData({
        name: '',
        category: 'Solar Panels',
        description: '',
        brand: '',
        model: '',
        specifications: {
          capacity: '',
          efficiency: '',
          warranty: '',
          dimensions: ''
        },
        costPrice: '',
        sellingPrice: '',
        quantity: '',
        minStockLevel: 5,
        supplier: {
          name: '',
          contact: '',
          email: ''
        }
      });
    }
  }, [item, open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('specifications.')) {
      const specField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        specifications: {
          ...prev.specifications,
          [specField]: value
        }
      }));
    } else if (name.startsWith('supplier.')) {
      const supplierField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        supplier: {
          ...prev.supplier,
          [supplierField]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    
    // Clear error when user types
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validation
    if (!formData.name || !formData.brand || !formData.model) {
      setError('Name, brand, and model are required');
      setLoading(false);
      return;
    }

    if (!formData.costPrice || !formData.sellingPrice || !formData.quantity) {
      setError('Cost price, selling price, and quantity are required');
      setLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const url = item 
        ? `http://localhost:5000/api/inventory/${item._id}`
        : 'http://localhost:5000/api/inventory';
      
      const method = item ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          costPrice: parseFloat(formData.costPrice),
          sellingPrice: parseFloat(formData.sellingPrice),
          quantity: parseInt(formData.quantity),
          minStockLevel: parseInt(formData.minStockLevel)
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to save inventory item');
      }

      onClose(); // Close form on success
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    'Solar Panels',
    'Inverters', 
    'Batteries',
    'Mounting Structures',
    'Accessories',
    'Other'
  ];

  const getCategorySpecs = (category) => {
    const specs = {
      'Solar Panels': ['Capacity (W)', 'Efficiency (%)', 'Warranty (Years)', 'Dimensions'],
      'Inverters': ['Capacity (kW)', 'Efficiency (%)', 'Warranty (Years)', 'Type'],
      'Batteries': ['Capacity (Ah)', 'Voltage (V)', 'Warranty (Years)', 'Type'],
      'Mounting Structures': ['Material', 'Load Capacity', 'Warranty (Years)', 'Compatibility'],
      'Accessories': ['Type', 'Compatibility', 'Warranty', 'Specifications'],
      'Other': ['Specification 1', 'Specification 2', 'Specification 3', 'Specification 4']
    };
    return specs[category] || specs['Other'];
  };

  const categorySpecs = getCategorySpecs(formData.category);

  return (
    <Dialog 
      open={open} 
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          background: 'rgba(15, 23, 42, 0.95)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '16px'
        }
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <DialogTitle sx={{ 
          color: 'white', 
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <Typography variant="h5" fontWeight="bold">
            {item ? 'Edit Inventory Item' : 'Add New Inventory Item'}
          </Typography>
          <Button onClick={onClose} sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
            <Close />
          </Button>
        </DialogTitle>

        <form onSubmit={handleSubmit}>
          <DialogContent sx={{ pt: 3 }}>
            {error && (
              <Alert severity="error" sx={{ mb: 3, background: 'rgba(239, 68, 68, 0.1)' }}>
                {error}
              </Alert>
            )}

            <Grid container spacing={3}>
              {/* Basic Information */}
              <Grid item xs={12}>
                <Typography variant="h6" sx={{ color: 'white', mb: 2 }}>
                  Basic Information
                </Typography>
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  label="Item Name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  sx={{
                    '& .MuiInputLabel-root': { color: 'rgba(255, 255, 255, 0.7)' },
                    '& .MuiOutlinedInput-root': {
                      '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' },
                      '&:hover fieldset': { borderColor: '#0ea5e9' },
                      '&.Mui-focused fieldset': { borderColor: '#0ea5e9' },
                      '& input': { color: 'white' }
                    }
                  }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>Category</InputLabel>
                  <Select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    label="Category"
                    sx={{
                      color: 'white',
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(255, 255, 255, 0.3)'
                      },
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#0ea5e9'
                      }
                    }}
                  >
                    {categories.map(category => (
                      <MenuItem key={category} value={category}>
                        {category}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  label="Brand"
                  name="brand"
                  value={formData.brand}
                  onChange={handleChange}
                  sx={{
                    '& .MuiInputLabel-root': { color: 'rgba(255, 255, 255, 0.7)' },
                    '& .MuiOutlinedInput-root': {
                      '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' },
                      '& input': { color: 'white' }
                    }
                  }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  label="Model"
                  name="model"
                  value={formData.model}
                  onChange={handleChange}
                  sx={{
                    '& .MuiInputLabel-root': { color: 'rgba(255, 255, 255, 0.7)' },
                    '& .MuiOutlinedInput-root': {
                      '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' },
                      '& input': { color: 'white' }
                    }
                  }}
                />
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
                  sx={{
                    '& .MuiInputLabel-root': { color: 'rgba(255, 255, 255, 0.7)' },
                    '& .MuiOutlinedInput-root': {
                      '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' },
                      '& textarea': { color: 'white' }
                    }
                  }}
                />
              </Grid>

              {/* Specifications */}
              <Grid item xs={12}>
                <Typography variant="h6" sx={{ color: 'white', mb: 2 }}>
                  Specifications
                </Typography>
              </Grid>

              {categorySpecs.map((spec, index) => (
                <Grid item xs={12} md={6} key={index}>
                  <TextField
                    fullWidth
                    label={spec}
                    name={`specifications.${spec.split(' ')[0].toLowerCase()}`}
                    value={formData.specifications[spec.split(' ')[0].toLowerCase()] || ''}
                    onChange={handleChange}
                    sx={{
                      '& .MuiInputLabel-root': { color: 'rgba(255, 255, 255, 0.7)' },
                      '& .MuiOutlinedInput-root': {
                        '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' },
                        '& input': { color: 'white' }
                      }
                    }}
                  />
                </Grid>
              ))}

              {/* Pricing & Stock */}
              <Grid item xs={12}>
                <Typography variant="h6" sx={{ color: 'white', mb: 2 }}>
                  Pricing & Stock
                </Typography>
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  required
                  type="number"
                  label="Cost Price (Rs)"
                  name="costPrice"
                  value={formData.costPrice}
                  onChange={handleChange}
                  sx={{
                    '& .MuiInputLabel-root': { color: 'rgba(255, 255, 255, 0.7)' },
                    '& .MuiOutlinedInput-root': {
                      '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' },
                      '& input': { color: 'white' }
                    }
                  }}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  required
                  type="number"
                  label="Selling Price (Rs)"
                  name="sellingPrice"
                  value={formData.sellingPrice}
                  onChange={handleChange}
                  sx={{
                    '& .MuiInputLabel-root': { color: 'rgba(255, 255, 255, 0.7)' },
                    '& .MuiOutlinedInput-root': {
                      '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' },
                      '& input': { color: 'white' }
                    }
                  }}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  required
                  type="number"
                  label="Quantity"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleChange}
                  sx={{
                    '& .MuiInputLabel-root': { color: 'rgba(255, 255, 255, 0.7)' },
                    '& .MuiOutlinedInput-root': {
                      '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' },
                      '& input': { color: 'white' }
                    }
                  }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Minimum Stock Level"
                  name="minStockLevel"
                  value={formData.minStockLevel}
                  onChange={handleChange}
                  helperText="Alert when stock falls below this level"
                  sx={{
                    '& .MuiInputLabel-root': { color: 'rgba(255, 255, 255, 0.7)' },
                    '& .MuiOutlinedInput-root': {
                      '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' },
                      '& input': { color: 'white' }
                    },
                    '& .MuiFormHelperText-root': {
                      color: 'rgba(255, 255, 255, 0.5)'
                    }
                  }}
                />
              </Grid>

              {/* Supplier Information */}
              <Grid item xs={12}>
                <Typography variant="h6" sx={{ color: 'white', mb: 2 }}>
                  Supplier Information (Optional)
                </Typography>
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Supplier Name"
                  name="supplier.name"
                  value={formData.supplier.name}
                  onChange={handleChange}
                  sx={{
                    '& .MuiInputLabel-root': { color: 'rgba(255, 255, 255, 0.7)' },
                    '& .MuiOutlinedInput-root': {
                      '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' },
                      '& input': { color: 'white' }
                    }
                  }}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Supplier Contact"
                  name="supplier.contact"
                  value={formData.supplier.contact}
                  onChange={handleChange}
                  sx={{
                    '& .MuiInputLabel-root': { color: 'rgba(255, 255, 255, 0.7)' },
                    '& .MuiOutlinedInput-root': {
                      '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' },
                      '& input': { color: 'white' }
                    }
                  }}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  type="email"
                  label="Supplier Email"
                  name="supplier.email"
                  value={formData.supplier.email}
                  onChange={handleChange}
                  sx={{
                    '& .MuiInputLabel-root': { color: 'rgba(255, 255, 255, 0.7)' },
                    '& .MuiOutlinedInput-root': {
                      '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' },
                      '& input': { color: 'white' }
                    }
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
              onClick={onClose}
              disabled={loading}
              sx={{
                color: 'rgba(255, 255, 255, 0.7)',
                borderColor: 'rgba(255, 255, 255, 0.3)'
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : <Save />}
              sx={{
                background: 'linear-gradient(135deg, #0ea5e9, #38bdf8)',
                px: 4
              }}
            >
              {loading ? 'Saving...' : (item ? 'Update Item' : 'Add Item')}
            </Button>
          </DialogActions>
        </form>
      </motion.div>
    </Dialog>
  );
};

export default InventoryForm;