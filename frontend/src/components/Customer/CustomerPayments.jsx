// src/components/Customer/CustomerPayments.jsx
import React, { useState, useEffect } from "react";
import {
  Box,
  Grid,
  Typography,
  Card,
  CardContent,
  Chip,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  Alert,
} from "@mui/material";
import { Payment, Receipt, Download, Visibility } from "@mui/icons-material";
import { motion } from "framer-motion";
import PaymentGateway from "../Payments/PaymentGateway";

const CustomerPayments = () => {
  const [customer, setCustomer] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [paymentDialog, setPaymentDialog] = useState({
    open: false,
    invoice: null, // Store invoice in state
    amount: 0,
  });

  useEffect(() => {
    loadCustomerData();
  }, []);

  const loadCustomerData = async () => {
    try {
      setLoading(true);

      const customerData = localStorage.getItem("customerData");
      if (!customerData) {
        throw new Error("No customer data found. Please log in again.");
      }

      const parsedCustomer = JSON.parse(customerData);
      setCustomer(parsedCustomer);

      const customerId = parsedCustomer._id || parsedCustomer.id;
      console.log("👤 Loading data for customer:", customerId);

      await Promise.all([
        fetchCustomerInvoices(customerId),
        fetchCustomerPayments(customerId),
      ]);
    } catch (err) {
      console.error("Error loading customer data:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomerInvoices = async (customerId) => {
    try {
      const token = localStorage.getItem("customerToken");
      const response = await fetch(
        `http://localhost:5000/api/invoices/customer/${customerId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const invoicesData = await response.json();
        console.log("✅ Invoices fetched:", invoicesData.length, "invoices");
        setInvoices(invoicesData);
      } else {
        console.error("❌ Invoice fetch failed:", response.status);
      }
    } catch (err) {
      console.error("🚨 Error fetching invoices:", err);
    }
  };

  const fetchCustomerPayments = async (customerId) => {
    try {
      const token = localStorage.getItem("customerToken");
      const response = await fetch(
        `http://localhost:5000/api/payments/customer/${customerId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const paymentsData = await response.json();
        setPayments(paymentsData);
      }
    } catch (err) {
      console.error("Error fetching payments:", err);
    }
  };

  // FIXED: handlePayNow function
  const handlePayNow = (invoice) => {
    console.log("🔵 Pay Now clicked for invoice:", invoice);
    console.log("🔵 Invoice ID:", invoice._id);
    console.log("🔵 Invoice Number:", invoice.invoiceNumber);
    console.log("🔵 Invoice Amount:", invoice.totalAmount);
    
    // Create a DEEP copy of the invoice to avoid reference issues
    const invoiceCopy = JSON.parse(JSON.stringify(invoice));
    
    setPaymentDialog({
      open: true,
      invoice: invoiceCopy, // Store the copy in state
      amount: invoice.totalAmount,
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      draft: "default",
      sent: "primary",
      paid: "success",
      overdue: "error",
      pending: "warning",
      completed: "success",
      failed: "error",
    };
    return colors[status] || "default";
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-PK", {
      style: "currency",
      currency: "PKR",
    }).format(amount);
  };

  const handleDownloadPDF = async (invoice) => {
    try {
      const token = localStorage.getItem("customerToken");
      const response = await fetch(
        `http://localhost:5000/api/invoices/${invoice._id}/pdf`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to generate PDF");
      }

      const data = await response.json();
      generatePDFFromData(data, invoice);
    } catch (error) {
      console.error("❌ PDF generation error:", error);
      alert("Failed to generate PDF: " + error.message);
    }
  };

  const generatePDFFromData = (data, invoice) => {
    const printWindow = window.open("", "_blank");
    const invoiceDate = new Date(invoice.createdAt).toLocaleDateString();
    const dueDate = new Date(invoice.dueDate).toLocaleDateString();

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice ${invoice.invoiceNumber}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 40px; color: #333; }
          .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #0ea5e9; padding-bottom: 20px; }
          .company-name { font-size: 24px; font-weight: bold; color: #0ea5e9; }
          .invoice-title { font-size: 20px; margin: 10px 0; }
          .details { display: flex; justify-content: space-between; margin: 20px 0; }
          .customer-info, .invoice-info { flex: 1; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
          th { background-color: #0ea5e9; color: white; }
          .totals { margin-top: 20px; text-align: right; }
          .total-row { font-weight: bold; font-size: 16px; }
          .footer { margin-top: 40px; text-align: center; color: #666; font-size: 12px; }
          @media print { body { margin: 0; } .no-print { display: none; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="company-name">Solar Tech Pakistan</div>
          <div class="invoice-title">INVOICE</div>
          <div>Invoice #: ${invoice.invoiceNumber}</div>
        </div>
        
        <div class="details">
          <div class="customer-info">
            <h3>Bill To:</h3>
            <p><strong>${invoice.customer?.contactPerson || "Customer"}</strong><br>
            ${invoice.customer?.companyName || ""}<br>
            ${invoice.customer?.email || ""}<br>
            ${invoice.customer?.phone || ""}</p>
          </div>
          <div class="invoice-info">
            <p><strong>Invoice Date:</strong> ${invoiceDate}</p>
            <p><strong>Due Date:</strong> ${dueDate}</p>
            <p><strong>Status:</strong> ${invoice.status.toUpperCase()}</p>
          </div>
        </div>
        
        <table>
          <thead>
            <tr>
              <th>Description</th>
              <th>Quantity</th>
              <th>Unit Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${invoice.items.map(item => `
              <tr>
                <td>${item.description}</td>
                <td>${item.quantity}</td>
                <td>Rs. ${item.unitPrice?.toLocaleString()}</td>
                <td>Rs. ${item.total?.toLocaleString()}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
        
        <div class="totals">
          <p>Subtotal: Rs. ${invoice.subtotal?.toLocaleString()}</p>
          ${invoice.taxAmount > 0 ? `<p>Tax: Rs. ${invoice.taxAmount?.toLocaleString()}</p>` : ""}
          ${invoice.discountAmount > 0 ? `<p>Discount: -Rs. ${invoice.discountAmount?.toLocaleString()}</p>` : ""}
          <p class="total-row">Total Amount: Rs. ${invoice.totalAmount?.toLocaleString()}</p>
        </div>
        
        ${invoice.notes ? `
          <div class="notes">
            <h3>Notes:</h3>
            <p>${invoice.notes}</p>
          </div>
        ` : ""}
        
        ${invoice.terms ? `
          <div class="terms">
            <h3>Terms & Conditions:</h3>
            <p>${invoice.terms}</p>
          </div>
        ` : ""}
        
        <div class="footer">
          <p>Thank you for your business!</p>
          <p>Solar Tech Pakistan • Phone: 051-1234567 • Email: info@solartech.pk</p>
          <button class="no-print" onclick="window.print()" style="padding: 10px 20px; background: #0ea5e9; color: white; border: none; border-radius: 5px; cursor: pointer;">Print Invoice</button>
        </div>
        
        <script>
          setTimeout(() => { window.print(); }, 500);
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "50vh" }}>
        <CircularProgress sx={{ color: "#0ea5e9" }} />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ color: "white", fontWeight: "bold", mb: 1 }}>
            My Payments & Invoices
          </Typography>
          <Typography variant="body1" sx={{ color: "rgba(255, 255, 255, 0.7)" }}>
            Manage your invoices and payment history
          </Typography>
        </Box>
      </motion.div>

      {error && (
        <Alert severity="error" sx={{ mb: 3, background: "rgba(239, 68, 68, 0.1)" }}>
          {error}
        </Alert>
      )}

      {/* Stats Overview */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: "rgba(255, 255, 255, 0.05)" }}>
              <CardContent>
                <Typography variant="h4" sx={{ color: "white", fontWeight: "bold" }}>
                  {invoices.length}
                </Typography>
                <Typography variant="body2" sx={{ color: "rgba(255, 255, 255, 0.7)" }}>
                  Total Invoices
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: "rgba(255, 255, 255, 0.05)" }}>
              <CardContent>
                <Typography variant="h4" sx={{ color: "#10b981", fontWeight: "bold" }}>
                  {invoices.filter((inv) => inv.status === "paid").length}
                </Typography>
                <Typography variant="body2" sx={{ color: "rgba(255, 255, 255, 0.7)" }}>
                  Paid Invoices
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: "rgba(255, 255, 255, 0.05)" }}>
              <CardContent>
                <Typography variant="h4" sx={{ color: "#f59e0b", fontWeight: "bold" }}>
                  {invoices.filter((inv) => inv.status === "sent").length}
                </Typography>
                <Typography variant="body2" sx={{ color: "rgba(255, 255, 255, 0.7)" }}>
                  Pending Payments
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: "rgba(255, 255, 255, 0.05)" }}>
              <CardContent>
                <Typography variant="h4" sx={{ color: "#ef4444", fontWeight: "bold" }}>
                  {invoices.filter((inv) => inv.status === "overdue").length}
                </Typography>
                <Typography variant="body2" sx={{ color: "rgba(255, 255, 255, 0.7)" }}>
                  Overdue Invoices
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </motion.div>

      {/* Invoices Table */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
        <Card sx={{ background: "rgba(255, 255, 255, 0.05)", mb: 4 }}>
          <CardContent>
            <Typography variant="h5" sx={{ color: "white", mb: 3 }}>
              My Invoices
            </Typography>

            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ color: "white", fontWeight: "bold" }}>Invoice #</TableCell>
                    <TableCell sx={{ color: "white", fontWeight: "bold" }}>Amount</TableCell>
                    <TableCell sx={{ color: "white", fontWeight: "bold" }}>Status</TableCell>
                    <TableCell sx={{ color: "white", fontWeight: "bold" }}>Due Date</TableCell>
                    <TableCell sx={{ color: "white", fontWeight: "bold" }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {invoices.map((invoice) => (
                    <TableRow key={invoice._id} hover>
                      <TableCell sx={{ color: "#0ea5e9", fontWeight: "bold" }}>
                        {invoice.invoiceNumber}
                      </TableCell>
                      <TableCell sx={{ color: "#10b981", fontWeight: "bold" }}>
                        {formatCurrency(invoice.totalAmount)}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={invoice.status.toUpperCase()}
                          color={getStatusColor(invoice.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell sx={{ color: "rgba(255, 255, 255, 0.7)" }}>
                        {new Date(invoice.dueDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {invoice.status === "sent" && (
                          <Button
                            variant="contained"
                            size="small"
                            startIcon={<Payment />}
                            onClick={() => handlePayNow(invoice)}
                            sx={{
                              background: "linear-gradient(135deg, #0ea5e9, #3b82f6)",
                              mr: 1,
                            }}
                          >
                            Pay Now
                          </Button>
                        )}
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<Download />}
                          onClick={() => handleDownloadPDF(invoice)}
                          sx={{
                            borderColor: "rgba(255, 255, 255, 0.3)",
                            color: "rgba(255, 255, 255, 0.7)",
                          }}
                        >
                          PDF
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            {invoices.length === 0 && (
              <Box sx={{ textAlign: "center", py: 4 }}>
                <Receipt sx={{ fontSize: 48, color: "rgba(255, 255, 255, 0.3)", mb: 2 }} />
                <Typography variant="h6" sx={{ color: "rgba(255, 255, 255, 0.7)" }}>
                  No invoices found
                </Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Payment History */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }}>
        <Card sx={{ background: "rgba(255, 255, 255, 0.05)" }}>
          <CardContent>
            <Typography variant="h5" sx={{ color: "white", mb: 3 }}>
              Payment History
            </Typography>

            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ color: "white", fontWeight: "bold" }}>Payment ID</TableCell>
                    <TableCell sx={{ color: "white", fontWeight: "bold" }}>Amount</TableCell>
                    <TableCell sx={{ color: "white", fontWeight: "bold" }}>Method</TableCell>
                    <TableCell sx={{ color: "white", fontWeight: "bold" }}>Status</TableCell>
                    <TableCell sx={{ color: "white", fontWeight: "bold" }}>Date</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {payments.map((payment) => (
                    <TableRow key={payment._id} hover>
                      <TableCell sx={{ color: "#0ea5e9", fontWeight: "bold" }}>
                        {payment.paymentId}
                      </TableCell>
                      <TableCell sx={{ color: "#10b981", fontWeight: "bold" }}>
                        {formatCurrency(payment.amount)}
                      </TableCell>
                      <TableCell sx={{ color: "white" }}>
                        {payment.paymentMethod.replace("_", " ").toUpperCase()}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={payment.status.toUpperCase()}
                          color={getStatusColor(payment.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell sx={{ color: "rgba(255, 255, 255, 0.7)" }}>
                        {new Date(payment.createdAt).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            {payments.length === 0 && (
              <Box sx={{ textAlign: "center", py: 4 }}>
                <Payment sx={{ fontSize: 48, color: "rgba(255, 255, 255, 0.3)", mb: 2 }} />
                <Typography variant="h6" sx={{ color: "rgba(255, 255, 255, 0.7)" }}>
                  No payment history
                </Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Payment Gateway Dialog */}
      <PaymentGateway
        open={paymentDialog.open}
        onClose={() => setPaymentDialog({ open: false, invoice: null, amount: 0 })}
        invoice={paymentDialog.invoice}
        amount={paymentDialog.amount}
        customer={customer}
      />
    </Box>
  );
};

export default CustomerPayments;