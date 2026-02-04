import React, { useState, useEffect } from "react";
import {
  Box,
  Container,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Chip,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { motion } from "framer-motion";
import {
  ArrowBack,
  CheckCircle,
  Cancel,
  Receipt,
  Download,
} from "@mui/icons-material";
import { useParams, useNavigate } from "react-router-dom";

const QuoteDetails = () => {
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionDialog, setActionDialog] = useState({ open: false, action: "" });

  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    fetchQuoteDetails();
  }, [id]);

  // In QuoteDetails.jsx - REPLACE the fetchQuoteDetails function with this:
const fetchQuoteDetails = async () => {
  try {
    setLoading(true);
    const token = localStorage.getItem("customerToken");
    
    console.log('🔍 [QuoteDetails] Fetching quote details for ID:', id);
    console.log('🔍 [QuoteDetails] Token exists:', !!token);

    // Use the CORRECT customer-specific endpoint (without email parameter)
    const response = await fetch(
      `http://localhost:5000/api/customer/quotes/${id}`,
      {
        headers: { 
          Authorization: `Bearer ${token}`,
        },
      }
    );

    console.log('📡 [QuoteDetails] API Response status:', response.status);

    if (response.ok) {
      const data = await response.json();
      console.log('✅ [QuoteDetails] Full API response:', data);
      
      if (data.success && data.quote) {
        console.log('🎯 [QuoteDetails] Setting quote data:', data.quote);
        setQuote(data.quote);
        setError("");
      } else {
        console.error('❌ [QuoteDetails] No quote data in response');
        throw new Error(data.message || "No quote data received");
      }
    } else {
      const errorData = await response.json().catch(() => ({}));
      console.error('❌ [QuoteDetails] API error:', errorData);
      throw new Error(errorData.message || "Failed to fetch quote details");
    }
  } catch (err) {
    console.error('🚨 [QuoteDetails] Error:', err);
    setError(err.message);
  } finally {
    setLoading(false);
  }
};

  // In QuoteDetails.jsx - REPLACE the handleQuoteAction function with this:
const handleQuoteAction = async (action) => {
  try {
    const token = localStorage.getItem("customerToken");

    console.log(`🔄 [QuoteDetails] ${action} quote:`, id);

    // Use the correct endpoint (without email parameter)
    const response = await fetch(
      `http://localhost:5000/api/customer/quotes/${id}/${action}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    console.log("📡 [QuoteDetails] Action response status:", response.status);

    if (response.ok) {
      const data = await response.json();
      console.log(`✅ [QuoteDetails] ${action} successful:`, data);
      
      if (data.success) {
        // Update the local quote state with the updated quote
        setQuote(data.quote);
        setActionDialog({ open: false, action: "" });
        setError("");
        
        // Show success message
        alert(data.message || `Quote ${action}ed successfully!`);
      } else {
        throw new Error(data.message || `Failed to ${action} quote`);
      }
    } else {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Failed to ${action} quote (Status: ${response.status})`);
    }
  } catch (err) {
    console.error("❌ [QuoteDetails] Action error:", err);
    setError(err.message);
  }
};

  const getStatusColor = (status) => {
    const colors = {
      draft: "default",
      sent: "primary",
      accepted: "success",
      rejected: "error",
      expired: "warning",
    };
    return colors[status] || "default";
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-PK", {
      style: "currency",
      currency: "PKR",
    }).format(amount || 0);
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
        }}
      >
        <CircularProgress sx={{ color: "#0ea5e9" }} />
      </Box>
    );
  }

  if (error && !quote) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
          py: 3,
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ display: "flex", alignItems: "center", mb: 4, gap: 2 }}>
            <Button
              startIcon={<ArrowBack />}
              onClick={() => navigate("/customer/dashboard")}
              sx={{
                color: "rgba(255, 255, 255, 0.7)",
                "&:hover": { color: "#0ea5e9" },
              }}
            >
              Back to Dashboard
            </Button>
            <Typography variant="h4" sx={{ color: "white", fontWeight: "bold" }}>
              Quote Details
            </Typography>
          </Box>

          <Alert severity="error" sx={{ background: "rgba(239, 68, 68, 0.1)", color: "white" }}>
            <Typography variant="h6" sx={{ mb: 1, color: "white" }}>
              Failed to Load Quote
            </Typography>
            <Typography variant="body2" sx={{ color: "white" }}>
              {error}
            </Typography>
            <Button
              variant="outlined"
              sx={{ mt: 2, color: "white", borderColor: "white" }}
              onClick={fetchQuoteDetails}
            >
              Try Again
            </Button>
          </Alert>
        </Container>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
        py: 3,
      }}
    >
      <Container maxWidth="lg">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Box sx={{ display: "flex", alignItems: "center", mb: 4, gap: 2 }}>
            <Button
              startIcon={<ArrowBack />}
              onClick={() => navigate("/customer/dashboard")}
              sx={{
                color: "rgba(255, 255, 255, 0.7)",
                "&:hover": { color: "#0ea5e9" },
              }}
            >
              Back to Dashboard
            </Button>
            <Typography variant="h4" sx={{ color: "white", fontWeight: "bold" }}>
              Quote Details
            </Typography>
          </Box>
        </motion.div>

        {error && (
          <Alert
            severity="error"
            sx={{ mb: 3, background: "rgba(239, 68, 68, 0.1)", color: "white" }}
          >
            {error}
          </Alert>
        )}

        {quote && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Grid container spacing={3}>
              <Grid item xs={12} lg={8}>
                <Card
                  sx={{
                    background: "rgba(255, 255, 255, 0.05)",
                    borderRadius: "16px",
                    backdropFilter: "blur(10px)",
                  }}
                >
                  <CardContent sx={{ p: 4 }}>
                    {/* Quote Header */}
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        mb: 4,
                      }}
                    >
                      <Box>
                        <Typography
                          variant="h4"
                          sx={{ color: "white", fontWeight: "bold", mb: 1 }}
                        >
                          {quote.quoteNumber || `Quote ${quote._id?.slice(-6)}`}
                        </Typography>
                        <Typography
                          variant="body1"
                          sx={{ color: "rgba(255, 255, 255, 0.7)" }}
                        >
                          Created: {new Date(quote.createdAt).toLocaleDateString()}
                        </Typography>
                      </Box>
                      <Chip
                        label={(quote.status || "draft").toUpperCase()}
                        color={getStatusColor(quote.status)}
                        sx={{ fontWeight: "bold", fontSize: "0.9rem" }}
                      />
                    </Box>

                    {/* Customer Information */}
                    <Box sx={{ mb: 4 }}>
                      <Typography
                        variant="h5"
                        sx={{ color: "white", mb: 3, fontWeight: "bold" }}
                      >
                        Customer Information
                      </Typography>
                      <Grid container spacing={2}>
                        <Grid item xs={12} md={6}>
                          <Typography variant="body2" sx={{ color: "rgba(255, 255, 255, 0.7)" }}>
                            Name
                          </Typography>
                          <Typography variant="body1" sx={{ color: "white", fontWeight: "bold" }}>
                            {quote.customer?.name || "N/A"}
                          </Typography>
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <Typography variant="body2" sx={{ color: "rgba(255, 255, 255, 0.7)" }}>
                            Email
                          </Typography>
                          <Typography variant="body1" sx={{ color: "white", fontWeight: "bold" }}>
                            {quote.customer?.email || "N/A"}
                          </Typography>
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <Typography variant="body2" sx={{ color: "rgba(255, 255, 255, 0.7)" }}>
                            Phone
                          </Typography>
                          <Typography variant="body1" sx={{ color: "white", fontWeight: "bold" }}>
                            {quote.customer?.phone || "N/A"}
                          </Typography>
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <Typography variant="body2" sx={{ color: "rgba(255, 255, 255, 0.7)" }}>
                            System Size
                          </Typography>
                          <Typography variant="body1" sx={{ color: "white", fontWeight: "bold" }}>
                            {quote.systemSize || quote.systemDetails?.systemSize || "N/A"} kW
                          </Typography>
                        </Grid>
                        <Grid item xs={12}>
                          <Typography variant="body2" sx={{ color: "rgba(255, 255, 255, 0.7)" }}>
                            Address
                          </Typography>
                          <Typography variant="body1" sx={{ color: "white", fontWeight: "bold" }}>
                            {quote.customer?.address || "Address not provided"}
                          </Typography>
                        </Grid>
                      </Grid>
                    </Box>

                    <Divider sx={{ borderColor: "rgba(255, 255, 255, 0.1)", my: 3 }} />

                    {/* System Details */}
                    <Box sx={{ mb: 4 }}>
                      <Typography
                        variant="h5"
                        sx={{ color: "white", mb: 3, fontWeight: "bold" }}
                      >
                        System Details
                      </Typography>
                      <Grid container spacing={2}>
                        <Grid item xs={12} md={6}>
                          <Typography variant="body2" sx={{ color: "rgba(255, 255, 255, 0.7)" }}>
                            System Size
                          </Typography>
                          <Typography variant="body1" sx={{ color: "white", fontWeight: "bold" }}>
                            {quote.systemSize || quote.systemDetails?.systemSize || "N/A"} kW
                          </Typography>
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <Typography variant="body2" sx={{ color: "rgba(255, 255, 255, 0.7)" }}>
                            Total Amount
                          </Typography>
                          <Typography variant="h6" sx={{ color: "#10b981", fontWeight: "bold" }}>
                            {formatCurrency(quote.totalAmount || quote.totalPrice)}
                          </Typography>
                        </Grid>
                        {quote.systemDetails && (
                          <>
                            <Grid item xs={12} md={6}>
                              <Typography variant="body2" sx={{ color: "rgba(255, 255, 255, 0.7)" }}>
                                Panel Count
                              </Typography>
                              <Typography variant="body1" sx={{ color: "white", fontWeight: "bold" }}>
                                {quote.systemDetails.panelCount || "N/A"}
                              </Typography>
                            </Grid>
                            <Grid item xs={12} md={6}>
                              <Typography variant="body2" sx={{ color: "rgba(255, 255, 255, 0.7)" }}>
                                Inverter Size
                              </Typography>
                              <Typography variant="body1" sx={{ color: "white", fontWeight: "bold" }}>
                                {quote.systemDetails.inverterSize || "N/A"} kW
                              </Typography>
                            </Grid>
                          </>
                        )}
                      </Grid>
                    </Box>

                    {/* Items Table */}
                    {quote.items && quote.items.length > 0 && (
                      <Box sx={{ mb: 4 }}>
                        <Typography variant="h5" sx={{ color: "white", mb: 3, fontWeight: "bold" }}>
                          Quote Items
                        </Typography>
                        <TableContainer component={Paper} sx={{ background: "rgba(255, 255, 255, 0.05)" }}>
                          <Table>
                            <TableHead>
                              <TableRow>
                                <TableCell sx={{ color: "white", fontWeight: "bold" }}>Description</TableCell>
                                <TableCell sx={{ color: "white", fontWeight: "bold" }}>Quantity</TableCell>
                                <TableCell sx={{ color: "white", fontWeight: "bold" }}>Unit Price</TableCell>
                                <TableCell sx={{ color: "white", fontWeight: "bold" }}>Total</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {quote.items.map((item, index) => (
                                <TableRow key={index}>
                                  <TableCell sx={{ color: "white" }}>{item.description}</TableCell>
                                  <TableCell sx={{ color: "white" }}>{item.quantity}</TableCell>
                                  <TableCell sx={{ color: "white" }}>
                                    {formatCurrency(item.unitPrice)}
                                  </TableCell>
                                  <TableCell sx={{ color: "#10b981", fontWeight: "bold" }}>
                                    {formatCurrency(item.total || item.totalPrice)}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </TableContainer>
                      </Box>
                    )}

                    {/* Action Buttons */}
                    {quote.status === "sent" && (
                      <Box sx={{ display: "flex", gap: 2, mt: 4, flexWrap: "wrap" }}>
                        <Button
                          variant="contained"
                          startIcon={<CheckCircle />}
                          onClick={() => setActionDialog({ open: true, action: "accept" })}
                          sx={{
                            background: "linear-gradient(135deg, #10b981, #34d399)",
                            px: 4,
                            py: 1.5,
                            fontWeight: "bold",
                            fontSize: "1rem",
                          }}
                        >
                          Accept Quote
                        </Button>
                        <Button
                          variant="outlined"
                          startIcon={<Cancel />}
                          onClick={() => setActionDialog({ open: true, action: "reject" })}
                          sx={{
                            borderColor: "#ef4444",
                            color: "#ef4444",
                            px: 4,
                            py: 1.5,
                            fontWeight: "bold",
                            fontSize: "1rem",
                            "&:hover": {
                              borderColor: "#dc2626",
                              backgroundColor: "rgba(239, 68, 68, 0.1)",
                            },
                          }}
                        >
                          Reject Quote
                        </Button>
                      </Box>
                    )}

                    {/* Status Message */}
                    {quote.status === "accepted" && (
                      <Alert severity="success" sx={{ mt: 3, background: "rgba(16, 185, 129, 0.1)" }}>
                        <Typography sx={{ color: "white", fontWeight: "bold" }}>
                          ✅ Quote Accepted
                        </Typography>
                        <Typography variant="body2" sx={{ color: "rgba(255, 255, 255, 0.8)" }}>
                          Thank you for accepting this quote. Our team will contact you shortly to proceed with the project.
                        </Typography>
                      </Alert>
                    )}

                    {quote.status === "rejected" && (
                      <Alert severity="error" sx={{ mt: 3, background: "rgba(239, 68, 68, 0.1)" }}>
                        <Typography sx={{ color: "white", fontWeight: "bold" }}>
                          ❌ Quote Rejected
                        </Typography>
                        <Typography variant="body2" sx={{ color: "rgba(255, 255, 255, 0.8)" }}>
                          This quote has been rejected. If you change your mind, please contact our team.
                        </Typography>
                      </Alert>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </motion.div>
        )}

        {/* Action Confirmation Dialog */}
        <Dialog
          open={actionDialog.open}
          onClose={() => setActionDialog({ open: false, action: "" })}
          PaperProps={{
            sx: {
              background: "rgba(255, 255, 255, 0.05)",
              backdropFilter: "blur(10px)",
              color: "white",
            },
          }}
        >
          <DialogTitle sx={{ color: "white", fontWeight: "bold" }}>
            Confirm {actionDialog.action === "accept" ? "Acceptance" : "Rejection"}
          </DialogTitle>
          <DialogContent>
            <Typography sx={{ color: "rgba(255, 255, 255, 0.8)" }}>
              Are you sure you want to {actionDialog.action} this quote?
              {actionDialog.action === "accept" && " This will create a new project and our team will contact you."}
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => setActionDialog({ open: false, action: "" })}
              sx={{ color: "rgba(255, 255, 255, 0.7)" }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => handleQuoteAction(actionDialog.action)}
              variant="contained"
              sx={{
                background: actionDialog.action === "accept" 
                  ? "linear-gradient(135deg, #10b981, #34d399)" 
                  : "linear-gradient(135deg, #ef4444, #dc2626)",
                color: "white",
              }}
            >
              Confirm {actionDialog.action === "accept" ? "Accept" : "Reject"}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};

export default QuoteDetails;