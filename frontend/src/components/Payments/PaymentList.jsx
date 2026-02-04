// src/components/Payments/PaymentList.jsx
import React, { useState, useEffect } from 'react';
import {
  Box, Grid, Typography, TextField, Button, Card, CardContent,
  Chip, IconButton, Menu, MenuItem, CircularProgress, Alert,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Dialog, DialogTitle, DialogContent, DialogActions
} from '@mui/material';
import {
  Add, MoreVert, Edit, Visibility, Payment,
  Search, FilterList, Download, CheckCircle, Pending
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import PaymentForm from './PaymentForm';

const PaymentList = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingPayment, setEditingPayment] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    status: 'all'
  });
  const [stats, setStats] = useState({});

  // Fetch payments
  const fetchPayments = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const queryParams = new URLSearchParams();
      
      if (filters.search) queryParams.append('search', filters.search);
      if (filters.status !== 'all') queryParams.append('status', filters.status);

      const [paymentsResponse, statsResponse] = await Promise.all([
        fetch(`http://localhost:5000/api/payments?${queryParams}`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch('http://localhost:5000/api/payments/stats/overview', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      if (!paymentsResponse.ok) throw new Error('Failed to fetch payments');
      if (!statsResponse.ok) throw new Error('Failed to fetch stats');

      const paymentsData = await paymentsResponse.json();
      const statsData = await statsResponse.json();

      setPayments(paymentsData);
      setStats(statsData);
      setError('');

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [filters]);

  const handleFormClose = () => {
    setShowForm(false);
    setEditingPayment(null);
    fetchPayments();
  };

  const getStatusColor = (status) => {
    const colors = {
      'pending': 'warning',
      'processing': 'info',
      'completed': 'success',
      'failed': 'error',
      'refunded': 'secondary',
      'cancelled': 'default'
    };
    return colors[status] || 'default';
  };

  const getStatusIcon = (status) => {
    const icons = {
      'pending': <Pending />,
      'processing': <Payment />,
      'completed': <CheckCircle />,
      'failed': <Payment />,
      'refunded': <Payment />,
      'cancelled': <Payment />
    };
    return icons[status] || <Payment />;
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
            Payment Management
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
            Manage customer payments and invoices ({payments.length} payments)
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
          Record Payment
        </Button>
      </Box>

      {/* Stats Overview */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: 'linear-gradient(135deg, #0ea5e9, #3b82f6)' }}>
              <CardContent>
                <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold' }}>
                  {formatCurrency(stats.totalRevenue || 0)}
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                  Total Revenue
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: 'linear-gradient(135deg, #10b981, #34d399)' }}>
              <CardContent>
                <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold' }}>
                  {stats.completedPayments || 0}
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                  Completed Payments
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: 'linear-gradient(135deg, #f59e0b, #fbbf24)' }}>
              <CardContent>
                <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold' }}>
                  {stats.pendingPayments || 0}
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                  Pending Payments
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: 'linear-gradient(135deg, #8b5cf6, #a78bfa)' }}>
              <CardContent>
                <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold' }}>
                  {stats.totalPayments || 0}
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                  Total Payments
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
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
                  placeholder="Search payments..."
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
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="processing">Processing</MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                  <MenuItem value="failed">Failed</MenuItem>
                  <MenuItem value="refunded">Refunded</MenuItem>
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

      {/* Payments Table */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Card sx={{ background: 'rgba(255, 255, 255, 0.05)' }}>
          <CardContent sx={{ p: 0 }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold', borderColor: 'rgba(255, 255, 255, 0.1)' }}>Payment ID</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold', borderColor: 'rgba(255, 255, 255, 0.1)' }}>Customer</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold', borderColor: 'rgba(255, 255, 255, 0.1)' }}>Amount</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold', borderColor: 'rgba(255, 255, 255, 0.1)' }}>Method</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold', borderColor: 'rgba(255, 255, 255, 0.1)' }}>Status</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold', borderColor: 'rgba(255, 255, 255, 0.1)' }}>Due Date</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold', borderColor: 'rgba(255, 255, 255, 0.1)' }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {payments.map((payment) => (
                    <TableRow key={payment._id} hover>
                      <TableCell sx={{ color: '#0ea5e9', fontWeight: 'bold', borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                        {payment.paymentId}
                      </TableCell>
                      <TableCell sx={{ color: 'white', borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                        <Box>
                          <Typography variant="body1" fontWeight="bold">
                            {payment.customer?.contactPerson}
                          </Typography>
                          <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                            {payment.customer?.email}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ color: '#10b981', fontWeight: 'bold', borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                        {formatCurrency(payment.amount)}
                      </TableCell>
                      <TableCell sx={{ color: 'white', borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                        <Chip 
                          label={payment.paymentMethod.replace('_', ' ').toUpperCase()} 
                          size="small"
                          variant="outlined"
                          sx={{ color: 'rgba(255, 255, 255, 0.8)' }}
                        />
                      </TableCell>
                      <TableCell sx={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                        <Chip 
                          icon={getStatusIcon(payment.status)}
                          label={payment.status.toUpperCase()} 
                          color={getStatusColor(payment.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell sx={{ color: 'rgba(255, 255, 255, 0.7)', borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                        {new Date(payment.dueDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell sx={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                        <IconButton sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                          <Visibility />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            {payments.length === 0 && (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Payment sx={{ fontSize: 48, color: 'rgba(255, 255, 255, 0.3)', mb: 2 }} />
                <Typography variant="h6" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                  No payments found
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                  {filters.search || filters.status !== 'all' 
                    ? 'Try adjusting your filters' 
                    : 'Record your first payment to get started'
                  }
                </Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Payment Form Modal */}
      <AnimatePresence>
        {showForm && (
          <PaymentForm
            payment={editingPayment}
            open={showForm}
            onClose={handleFormClose}
          />
        )}
      </AnimatePresence>
    </Box>
  );
};

export default PaymentList;