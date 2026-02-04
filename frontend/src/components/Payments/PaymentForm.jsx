// src/components/Payments/PaymentForm.jsx
import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, Grid, Typography, Box, Alert,
  CircularProgress, FormControl, InputLabel, Select, MenuItem
} from '@mui/material';
import { motion } from 'framer-motion';
import { Close, Save } from '@mui/icons-material';

const PaymentForm = ({ payment, open, onClose }) => {
  const [formData, setFormData] = useState({
    customer: '',
    project: '',
    quote: '',
    amount: '',
    paymentMethod: 'bank_transfer',
    dueDate: '',
    description: ''
  });
  const [customers, setCustomers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      loadFormData();
      if (payment) {
        setFormData({
          customer: payment.customer?._id || '',
          project: payment.project?._id || '',
          quote: payment.quote?._id || '',
          amount: payment.amount || '',
          paymentMethod: payment.paymentMethod || 'bank_transfer',
          dueDate: payment.dueDate ? new Date(payment.dueDate).toISOString().split('T')[0] : '',
          description: payment.description || ''
        });
      }
    }
  }, [payment, open]);

  const loadFormData = async () => {
    try {
      const token = localStorage.getItem('token');
      
      const [customersRes, projectsRes, quotesRes] = await Promise.all([
        fetch('http://localhost:5000/api/customers', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch('http://localhost:5000/api/projects', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch('http://localhost:5000/api/quotes', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      if (customersRes.ok) setCustomers(await customersRes.json());
      if (projectsRes.ok) setProjects(await projectsRes.json());
      if (quotesRes.ok) setQuotes(await quotesRes.json());

    } catch (err) {
      console.error('Error loading form data:', err);
    }
  };

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    // Validation
    if (!formData.customer || !formData.amount || !formData.dueDate) {
      setError('Customer, amount, and due date are required');
      setSaving(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const url = payment 
        ? `http://localhost:5000/api/payments/${payment._id}`
        : 'http://localhost:5000/api/payments';
      
      const method = payment ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          amount: parseFloat(formData.amount),
          dueDate: new Date(formData.dueDate)
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to save payment');
      }

      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const paymentMethods = [
    { value: 'bank_transfer', label: 'Bank Transfer' },
    { value: 'credit_card', label: 'Credit Card' },
    { value: 'debit_card', label: 'Debit Card' },
    { value: 'jazzcash', label: 'JazzCash' },
    { value: 'easypaisa', label: 'EasyPaisa' },
    { value: 'cash', label: 'Cash' },
    { value: 'other', label: 'Other' }
  ];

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
            {payment ? 'Edit Payment' : 'Record New Payment'}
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
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>Customer</InputLabel>
                  <Select
                    name="customer"
                    value={formData.customer}
                    onChange={handleChange}
                    label="Customer"
                    required
                    sx={{
                      color: 'white',
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(255, 255, 255, 0.3)'
                      }
                    }}
                  >
                    {customers.map(customer => (
                      <MenuItem key={customer._id} value={customer._id}>
                        {customer.contactPerson} - {customer.email}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>Project</InputLabel>
                  <Select
                    name="project"
                    value={formData.project}
                    onChange={handleChange}
                    label="Project"
                    sx={{
                      color: 'white',
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(255, 255, 255, 0.3)'
                      }
                    }}
                  >
                    <MenuItem value="">None</MenuItem>
                    {projects.map(project => (
                      <MenuItem key={project._id} value={project._id}>
                        {project.title} - {project.systemSize}kW
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>Quote</InputLabel>
                  <Select
                    name="quote"
                    value={formData.quote}
                    onChange={handleChange}
                    label="Quote"
                    sx={{
                      color: 'white',
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(255, 255, 255, 0.3)'
                      }
                    }}
                  >
                    <MenuItem value="">None</MenuItem>
                    {quotes.map(quote => (
                      <MenuItem key={quote._id} value={quote._id}>
                        {quote.quoteNumber} - {new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR' }).format(quote.totalAmount)}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  type="number"
                  label="Amount (PKR)"
                  name="amount"
                  value={formData.amount}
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
                <FormControl fullWidth>
                  <InputLabel sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>Payment Method</InputLabel>
                  <Select
                    name="paymentMethod"
                    value={formData.paymentMethod}
                    onChange={handleChange}
                    label="Payment Method"
                    sx={{
                      color: 'white',
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(255, 255, 255, 0.3)'
                      }
                    }}
                  >
                    {paymentMethods.map(method => (
                      <MenuItem key={method.value} value={method.value}>
                        {method.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  type="date"
                  label="Due Date"
                  name="dueDate"
                  value={formData.dueDate}
                  onChange={handleChange}
                  InputLabelProps={{ shrink: true }}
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
              {saving ? 'Saving...' : (payment ? 'Update Payment' : 'Record Payment')}
            </Button>
          </DialogActions>
        </form>
      </motion.div>
    </Dialog>
  );
};

export default PaymentForm;