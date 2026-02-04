const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const leadsRoutes = require("./routes/leads.route.js")
const userRoutes = require('./routes/userRoutes');
const projectRoutes = require('./routes/projectRoutes');
const dashboardRoutes = require('./routes/dashboard');
const ticketRoutes = require('./routes/ticketRoutes');
const quotationRoutes = require('./routes/quotationRoutes');
const contactRoutes = require('./routes/contact');
const inventoryRoutes = require('./routes/inventory');
const quoteRoutes = require('./routes/quotes');
const customerAuthRoutes = require('./routes/customerAuth');
const customerQuotesRoutes = require('./routes/customerQuotes');
const customerProjectsRoutes = require('./routes/customerProjects');
const paymentRoutes = require('./routes/payments');
const invoiceRoutes = require('./routes/invoices');
const jazzcashRoutes = require('./routes/paymentGateways/jazzcash');
const easypaisaRoutes = require('./routes/paymentGateways/easypaisa');

const testRoutes = require('./routes/testRoutes');

require('dotenv').config();

// Create Express App
const app = express();

// Middleware
app.use(cors()); // Enable CORS for all routes
app.use(express.json()); // Parse incoming JSON data

app.use('/api/auth', authRoutes);
app.use('/api/leads', leadsRoutes);
app.use('/api/users', userRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/quotations', quotationRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/quotes', quoteRoutes);
app.use('/api/customer/auth', customerAuthRoutes);
app.use('/api/customer/quotes', customerQuotesRoutes);
app.use('/api/customer/projects', customerProjectsRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/invoices', invoiceRoutes);
// app.use('/api/payment-gateways/jazzcash', jazzcashRoutes);
// app.use('/api/payment-gateways/easypaisa', easypaisaRoutes);

app.use('/api/test', testRoutes);



// MongoDB Connection
mongoose.connect(process.env.MONGO_URI,)
.then(() => console.log('MongoDB connected successfully!'))
.catch((err) => console.error('MongoDB connection error:', err));

// Basic Route for Testing
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to the SolarTechPro API!' });
});




// Start the Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});