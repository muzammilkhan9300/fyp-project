// src/components/Quotes/QuoteForm.jsx
import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Grid,
  Typography,
  Box,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip
} from '@mui/material';
import { motion } from 'framer-motion';
import { Close, Save, Add, Delete, Search } from '@mui/icons-material';

const QuoteForm = ({ quote, open, onClose }) => {
  const [formData, setFormData] = useState({
    customer: {
      name: '',
      email: '',
      phone: '',
      address: ''
    },
    systemSize: '',
    items: [],
    laborCost: 0,
    transportationCost: 0,
    taxes: 0,
    discount: 0,
    validity: 30,
    notes: '',
    terms: 'Payment: 50% advance, 50% on completion. Warranty: 25 years on panels, 10 years on inverter, 5 years on workmanship.'
  });
  const [inventory, setInventory] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const [quantity, setQuantity] = useState(1);

  // Load data
  useEffect(() => {
    if (open) {
      fetchInventory();
      fetchProjects();
      
      if (quote) {
        setFormData({
          customer: quote.customer || { name: '', email: '', phone: '', address: '' },
          systemSize: quote.systemSize || '',
          items: quote.items || [],
          laborCost: quote.laborCost || 0,
          transportationCost: quote.transportationCost || 0,
          taxes: quote.taxes || 0,
          discount: quote.discount || 0,
          validity: quote.validity || 30,
          notes: quote.notes || '',
          terms: quote.terms || 'Payment: 50% advance, 50% on completion. Warranty: 25 years on panels, 10 years on inverter, 5 years on workmanship.'
        });
      } else {
        setFormData({
          customer: { name: '', email: '', phone: '', address: '' },
          systemSize: '',
          items: [],
          laborCost: 0,
          transportationCost: 0,
          taxes: 0,
          discount: 0,
          validity: 30,
          notes: '',
          terms: 'Payment: 50% advance, 50% on completion. Warranty: 25 years on panels, 10 years on inverter, 5 years on workmanship.'
        });
      }
    }
  }, [quote, open]);

  const fetchInventory = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/inventory', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setInventory(data.filter(item => item.isActive));
      }
    } catch (err) {
      console.error('Failed to fetch inventory:', err);
    }
  };

  const fetchProjects = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/projects', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setProjects(data);
      }
    } catch (err) {
      console.error('Failed to fetch projects:', err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('customer.')) {
      const field = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        customer: {
          ...prev.customer,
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

  const addItem = () => {
    if (!selectedItem || quantity < 1) {
      setError('Please select an item and quantity');
      return;
    }

    const existingItemIndex = formData.items.findIndex(
      item => item.inventoryItem._id === selectedItem._id
    );

    if (existingItemIndex > -1) {
      setError('Item already added to quote');
      return;
    }

    const newItem = {
      inventoryItem: selectedItem,
      quantity: parseInt(quantity),
      unitPrice: selectedItem.sellingPrice,
      totalPrice: selectedItem.sellingPrice * parseInt(quantity)
    };

    setFormData(prev => ({
      ...prev,
      items: [...prev.items, newItem]
    }));

    setSelectedItem(null);
    setQuantity(1);
    setError('');
  };

  const removeItem = (index) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const calculateTotals = () => {
    const itemsTotal = formData.items.reduce((sum, item) => sum + item.totalPrice, 0);
    const subtotal = itemsTotal + parseFloat(formData.laborCost || 0) + parseFloat(formData.transportationCost || 0);
    const taxAmount = (subtotal * parseFloat(formData.taxes || 0)) / 100;
    const discountAmount = (subtotal * parseFloat(formData.discount || 0)) / 100;
    const total = subtotal + taxAmount - discountAmount;

    return { itemsTotal, subtotal, taxAmount, discountAmount, total };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    // Validation
    if (!formData.customer.name || !formData.customer.email || !formData.customer.phone) {
      setError('Customer name, email, and phone are required');
      setSaving(false);
      return;
    }

    if (!formData.systemSize) {
      setError('System size is required');
      setSaving(false);
      return;
    }

    if (formData.items.length === 0) {
      setError('Please add at least one item to the quote');
      setSaving(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const url = quote 
        ? `http://localhost:5000/api/quotes/${quote._id}`
        : 'http://localhost:5000/api/quotes';
      
      const method = quote ? 'PUT' : 'POST';

      const payload = {
        ...formData,
        systemSize: parseFloat(formData.systemSize),
        laborCost: parseFloat(formData.laborCost || 0),
        transportationCost: parseFloat(formData.transportationCost || 0),
        taxes: parseFloat(formData.taxes || 0),
        discount: parseFloat(formData.discount || 0),
        items: formData.items.map(item => ({
          inventoryItem: item.inventoryItem._id,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice
        }))
      };

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to save quote');
      }

      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const { itemsTotal, subtotal, taxAmount, discountAmount, total } = calculateTotals();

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
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '16px',
          maxHeight: '90vh'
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
            {quote ? `Edit Quote ${quote.quoteNumber}` : 'Create New Quote'}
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
              {/* Customer Information */}
              <Grid item xs={12}>
                <Typography variant="h6" sx={{ color: 'white', mb: 2 }}>
                  Customer Information
                </Typography>
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  label="Customer Name"
                  name="customer.name"
                  value={formData.customer.name}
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
                <TextField
                  fullWidth
                  required
                  type="email"
                  label="Customer Email"
                  name="customer.email"
                  value={formData.customer.email}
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
                  label="Customer Phone"
                  name="customer.phone"
                  value={formData.customer.phone}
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
                  label="Customer Address"
                  name="customer.address"
                  value={formData.customer.address}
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

              {/* System Information */}
              <Grid item xs={12}>
                <Typography variant="h6" sx={{ color: 'white', mb: 2 }}>
                  System Information
                </Typography>
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  type="number"
                  label="System Size (kW)"
                  name="systemSize"
                  value={formData.systemSize}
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
                  label="Quote Validity (Days)"
                  name="validity"
                  value={formData.validity}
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

              {/* Add Items */}
              <Grid item xs={12}>
                <Typography variant="h6" sx={{ color: 'white', mb: 2 }}>
                  Add Items
                </Typography>
                <Card sx={{ background: 'rgba(255, 255, 255, 0.05)', mb: 2 }}>
                  <CardContent>
                    <Grid container spacing={2} alignItems="center">
                      <Grid item xs={12} md={5}>
                        <FormControl fullWidth>
                          <InputLabel sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>Select Item</InputLabel>
                          <Select
                            value={selectedItem?._id || ''}
                            onChange={(e) => {
                              const item = inventory.find(i => i._id === e.target.value);
                              setSelectedItem(item);
                            }}
                            label="Select Item"
                            sx={{
                              color: 'white',
                              '& .MuiOutlinedInput-notchedOutline': {
                                borderColor: 'rgba(255, 255, 255, 0.3)'
                              }
                            }}
                          >
                            {inventory.map(item => (
                              <MenuItem key={item._id} value={item._id}>
                                {item.name} - {item.brand} ({item.sellingPrice.toLocaleString()} Rs)
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Grid>
                      <Grid item xs={12} md={3}>
                        <TextField
                          fullWidth
                          type="number"
                          label="Quantity"
                          value={quantity}
                          onChange={(e) => setQuantity(e.target.value)}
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
                        <Button
                          fullWidth
                          variant="contained"
                          startIcon={<Add />}
                          onClick={addItem}
                          sx={{
                            background: 'linear-gradient(135deg, #10b981, #34d399)',
                            height: '56px'
                          }}
                        >
                          Add Item
                        </Button>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>

              {/* Items Table */}
              {formData.items.length > 0 && (
                <Grid item xs={12}>
                  <Typography variant="h6" sx={{ color: 'white', mb: 2 }}>
                    Quote Items ({formData.items.length})
                  </Typography>
                  <TableContainer component={Paper} sx={{ background: 'transparent' }}>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell sx={{ color: 'white', borderColor: 'rgba(255, 255, 255, 0.1)' }}>Item</TableCell>
                          <TableCell sx={{ color: 'white', borderColor: 'rgba(255, 255, 255, 0.1)' }}>Quantity</TableCell>
                          <TableCell sx={{ color: 'white', borderColor: 'rgba(255, 255, 255, 0.1)' }}>Unit Price</TableCell>
                          <TableCell sx={{ color: 'white', borderColor: 'rgba(255, 255, 255, 0.1)' }}>Total</TableCell>
                          <TableCell sx={{ color: 'white', borderColor: 'rgba(255, 255, 255, 0.1)' }}>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {formData.items.map((item, index) => (
                          <TableRow key={index}>
                            <TableCell sx={{ color: 'white', borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                              <Box>
                                <Typography variant="body1" fontWeight="bold">
                                  {item.inventoryItem.name}
                                </Typography>
                                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                                  {item.inventoryItem.brand} - {item.inventoryItem.model}
                                </Typography>
                              </Box>
                            </TableCell>
                            <TableCell sx={{ color: 'white', borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                              {item.quantity}
                            </TableCell>
                            <TableCell sx={{ color: 'white', borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                              Rs. {item.unitPrice.toLocaleString()}
                            </TableCell>
                            <TableCell sx={{ color: '#10b981', fontWeight: 'bold', borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                              Rs. {item.totalPrice.toLocaleString()}
                            </TableCell>
                            <TableCell sx={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                              <IconButton 
                                onClick={() => removeItem(index)}
                                sx={{ color: '#ef4444' }}
                              >
                                <Delete />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Grid>
              )}

              {/* Additional Costs */}
              <Grid item xs={12}>
                <Typography variant="h6" sx={{ color: 'white', mb: 2 }}>
                  Additional Costs & Terms
                </Typography>
              </Grid>

              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  type="number"
                  label="Labor Cost (Rs)"
                  name="laborCost"
                  value={formData.laborCost}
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

              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  type="number"
                  label="Transportation (Rs)"
                  name="transportationCost"
                  value={formData.transportationCost}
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

              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  type="number"
                  label="Taxes (%)"
                  name="taxes"
                  value={formData.taxes}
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

              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  type="number"
                  label="Discount (%)"
                  name="discount"
                  value={formData.discount}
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

              {/* Summary */}
              <Grid item xs={12}>
                <Card sx={{ background: 'rgba(255, 255, 255, 0.05)' }}>
                  <CardContent>
                    <Typography variant="h6" sx={{ color: 'white', mb: 2 }}>
                      Quote Summary
                    </Typography>
                    <Grid container spacing={1}>
                      <Grid item xs={6}>
                        <Typography sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>Items Total:</Typography>
                      </Grid>
                      <Grid item xs={6} textAlign="right">
                        <Typography sx={{ color: 'white' }}>Rs. {itemsTotal.toLocaleString()}</Typography>
                      </Grid>
                      
                      <Grid item xs={6}>
                        <Typography sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>Labor Cost:</Typography>
                      </Grid>
                      <Grid item xs={6} textAlign="right">
                        <Typography sx={{ color: 'white' }}>Rs. {parseFloat(formData.laborCost || 0).toLocaleString()}</Typography>
                      </Grid>
                      
                      <Grid item xs={6}>
                        <Typography sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>Transportation:</Typography>
                      </Grid>
                      <Grid item xs={6} textAlign="right">
                        <Typography sx={{ color: 'white' }}>Rs. {parseFloat(formData.transportationCost || 0).toLocaleString()}</Typography>
                      </Grid>
                      
                      <Grid item xs={6}>
                        <Typography sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>Subtotal:</Typography>
                      </Grid>
                      <Grid item xs={6} textAlign="right">
                        <Typography sx={{ color: 'white' }}>Rs. {subtotal.toLocaleString()}</Typography>
                      </Grid>
                      
                      <Grid item xs={6}>
                        <Typography sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>Taxes ({formData.taxes}%):</Typography>
                      </Grid>
                      <Grid item xs={6} textAlign="right">
                        <Typography sx={{ color: 'white' }}>Rs. {taxAmount.toLocaleString()}</Typography>
                      </Grid>
                      
                      <Grid item xs={6}>
                        <Typography sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>Discount ({formData.discount}%):</Typography>
                      </Grid>
                      <Grid item xs={6} textAlign="right">
                        <Typography sx={{ color: '#ef4444' }}>- Rs. {discountAmount.toLocaleString()}</Typography>
                      </Grid>
                      
                      <Grid item xs={6}>
                        <Typography variant="h6" sx={{ color: 'white', mt: 1 }}>Total Amount:</Typography>
                      </Grid>
                      <Grid item xs={6} textAlign="right">
                        <Typography variant="h6" sx={{ color: '#10b981', mt: 1 }}>
                          Rs. {total.toLocaleString()}
                        </Typography>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>

              {/* Notes */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Notes"
                  name="notes"
                  value={formData.notes}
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
            </Grid>
          </DialogContent>

          <DialogActions sx={{ 
            borderTop: '1px solid rgba(255, 255, 255, 0.1)', 
            p: 3,
            gap: 2 
          }}>
            <Button
              onClick={onClose}
              disabled={saving}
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
              disabled={saving}
              startIcon={saving ? <CircularProgress size={20} /> : <Save />}
              sx={{
                background: 'linear-gradient(135deg, #0ea5e9, #38bdf8)',
                px: 4
              }}
            >
              {saving ? 'Saving...' : (quote ? 'Update Quote' : 'Create Quote')}
            </Button>
          </DialogActions>
        </form>
      </motion.div>
    </Dialog>
  );
};

export default QuoteForm;