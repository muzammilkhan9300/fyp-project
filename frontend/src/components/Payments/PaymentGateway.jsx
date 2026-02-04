// src/components/Payments/PaymentGateway.jsx
import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  Typography,
  Box,
  Card,
  CardContent,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  CircularProgress,
  Alert,
} from "@mui/material";
import { motion } from "framer-motion";
import { Close, Payment } from "@mui/icons-material";

const PaymentGateway = ({ open, onClose, invoice, amount, customer }) => {
  console.log("🟡 PaymentGateway received invoice:", invoice);
  console.log("🟡 PaymentGateway received amount:", amount);
  console.log("🟡 PaymentGateway received customer:", customer);

  // FIX: Handle null invoice gracefully
  const [selectedGateway, setSelectedGateway] = useState("");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  const paymentGateways = [
    {
      id: "jazzcash",
      name: "JazzCash",
      description: "Pay via JazzCash wallet or bank account",
      icon: "📱",
      supported: true,
    },
    {
      id: "easypaisa",
      name: "EasyPaisa",
      description: "Pay via EasyPaisa wallet or bank account",
      icon: "💳",
      supported: true,
    },
    {
      id: "bank_transfer",
      name: "Bank Transfer",
      description: "Manual bank transfer",
      icon: "🏦",
      supported: true,
    },
    {
      id: "credit_card",
      name: "Credit Card",
      description: "International cards supported",
      icon: "💳",
      supported: false,
    },
  ];

  // FIX: Add validation before processing payment
  const handlePayment = async () => {
    if (!selectedGateway) {
      setError("Please select a payment method");
      return;
    }

    // FIX: Validate that we have required data
    if (!invoice || !invoice._id) {
      setError("Invoice data is missing. Please try again.");
      return;
    }

    if (!customer || !customer.id) {
      setError("Customer data is missing. Please try again.");
      return;
    }

    setProcessing(true);
    setError("");

    try {
      let response;

      // FIX: Use safe access to invoice properties
      const invoiceNumber = invoice?.invoiceNumber || "Unknown";
      const invoiceId = invoice?._id;

      if (selectedGateway === "jazzcash") {
        response = await fetch(
          "http://localhost:5000/api/payment-gateways/jazzcash/create-payment",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("customerToken")}`,
            },
            body: JSON.stringify({
              amount: amount,
              customerEmail: customer?.email,
              customerPhone: customer?.phone,
              description: `Payment for invoice ${invoiceNumber}`,
              returnUrl: `${window.location.origin}/payment-success?invoice=${invoiceId}`,
            }),
          }
        );
      } else if (selectedGateway === "easypaisa") {
        response = await fetch(
          "http://localhost:5000/api/payment-gateways/easypaisa/create-payment",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("customerToken")}`,
            },
            body: JSON.stringify({
              amount: amount,
              customerEmail: customer?.email,
              customerPhone: customer?.phone,
              description: `Payment for invoice ${invoiceNumber}`,
            }),
          }
        );
      } else if (selectedGateway === "bank_transfer") {
        // For bank transfer, create a pending payment record
        response = await fetch("http://localhost:5000/api/payments/process", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("customerToken")}`,
          },
          body: JSON.stringify({
            invoiceId: invoiceId,
            amount: amount,
            paymentMethod: selectedGateway,
            customerId: customer?.id,
            description: `Payment for invoice ${invoiceNumber}`,
          }),
        });
      }

      if (!response || !response.ok) {
        throw new Error("Payment gateway error");
      }

      const data = await response.json();

      if (selectedGateway === "bank_transfer") {
        // Show bank transfer instructions
        showBankTransferDetails(data.payment);
      } else if (data.success && data.paymentUrl) {
        // For JazzCash/EasyPaisa - redirect to payment page
        redirectToPaymentGateway(data, selectedGateway);
      } else {
        throw new Error("Invalid response from payment gateway");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  };

  const redirectToPaymentGateway = (data, gateway) => {
    // Create a form to submit to the payment gateway
    const form = document.createElement("form");
    form.method = "POST";
    form.action = data.paymentUrl;
    form.target = "_blank";

    // Add all payment data as hidden inputs
    Object.keys(data.paymentData).forEach((key) => {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = key;
      input.value = data.paymentData[key];
      form.appendChild(input);
    });

    document.body.appendChild(form);
    form.submit();
    document.body.removeChild(form);

    // Show instructions while redirecting
    alert(
      `Redirecting to ${gateway.toUpperCase()} payment page...\n\nIf not redirected automatically, please check pop-up blocker.`
    );
    onClose();
  };

  const showBankTransferDetails = (payment) => {
    const bankDetails = `
🏦 Bank Transfer Instructions:

Bank: Habib Bank Limited
Account Title: Solar Tech Pakistan  
Account Number: 0123-45678901
IBAN: PK00HABB0012345678901
Amount: Rs. ${amount}
Reference: ${payment.transactionId}

IMPORTANT: Use the reference number above in transfer details.
Payment will be verified within 24 hours.
Transaction ID: ${payment.transactionId}
  `;
    alert(bankDetails);
    onClose();
    window.location.reload();
  };

  // FIX: Show error if invoice is null
  if (!invoice) {
    return (
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            background: "rgba(15, 23, 42, 0.95)",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            borderRadius: "16px",
          },
        }}
      >
        <DialogContent sx={{ textAlign: "center", py: 4 }}>
          <Alert severity="error" sx={{ mb: 2 }}>
            Invoice data is missing. Please close this dialog and try again.
          </Alert>
          <Button onClick={onClose} variant="contained">
            Close
          </Button>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          background: "rgba(15, 23, 42, 0.95)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
          borderRadius: "16px",
        },
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <DialogTitle
          sx={{
            color: "white",
            borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography variant="h5" fontWeight="bold">
            Complete Payment
          </Typography>
          <Button onClick={onClose} sx={{ color: "rgba(255, 255, 255, 0.7)" }}>
            <Close />
          </Button>
        </DialogTitle>

        <DialogContent sx={{ pt: 3 }}>
          {error && (
            <Alert
              severity="error"
              sx={{ mb: 3, background: "rgba(239, 68, 68, 0.1)" }}
            >
              {error}
            </Alert>
          )}

          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" sx={{ color: "white", mb: 1 }}>
              Payment Details
            </Typography>
            <Typography sx={{ color: "rgba(255, 255, 255, 0.7)" }}>
              Amount: <strong>Rs. {amount?.toLocaleString()}</strong>
            </Typography>
            <Typography sx={{ color: "rgba(255, 255, 255, 0.7)" }}>
              Invoice: <strong>{invoice?.invoiceNumber}</strong>
            </Typography>
            <Typography sx={{ color: "rgba(255, 255, 255, 0.7)", fontSize: '0.8rem', mt: 1 }}>
              Invoice ID: {invoice?._id}
            </Typography>
          </Box>

          <FormControl component="fieldset" fullWidth>
            <Typography variant="h6" sx={{ color: "white", mb: 2 }}>
              Select Payment Method
            </Typography>

            <RadioGroup
              value={selectedGateway}
              onChange={(e) => setSelectedGateway(e.target.value)}
            >
              <Grid container spacing={2}>
                {paymentGateways.map((gateway) => (
                  <Grid item xs={12} key={gateway.id}>
                    <Card
                      sx={{
                        background: "rgba(255, 255, 255, 0.05)",
                        border:
                          selectedGateway === gateway.id
                            ? "2px solid #0ea5e9"
                            : "1px solid rgba(255, 255, 255, 0.1)",
                        cursor: gateway.supported ? "pointer" : "not-allowed",
                        opacity: gateway.supported ? 1 : 0.5,
                      }}
                      onClick={() =>
                        gateway.supported && setSelectedGateway(gateway.id)
                      }
                    >
                      <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
                        <Box sx={{ display: "flex", alignItems: "center" }}>
                          <FormControlLabel
                            value={gateway.id}
                            control={<Radio />}
                            label={
                              <Box sx={{ ml: 1 }}>
                                <Typography
                                  variant="body1"
                                  sx={{ color: "white", fontWeight: "bold" }}
                                >
                                  <span style={{ marginRight: 8 }}>
                                    {gateway.icon}
                                  </span>
                                  {gateway.name}
                                  {!gateway.supported && (
                                    <Typography
                                      component="span"
                                      variant="caption"
                                      sx={{
                                        color: "#ef4444",
                                        ml: 1,
                                        background: "rgba(239, 68, 68, 0.1)",
                                        px: 1,
                                        py: 0.5,
                                        borderRadius: 1,
                                      }}
                                    >
                                      Coming Soon
                                    </Typography>
                                  )}
                                </Typography>
                                <Typography
                                  variant="body2"
                                  sx={{ color: "rgba(255, 255, 255, 0.7)" }}
                                >
                                  {gateway.description}
                                </Typography>
                              </Box>
                            }
                            sx={{ width: "100%", m: 0 }}
                            disabled={!gateway.supported}
                          />
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </RadioGroup>
          </FormControl>
        </DialogContent>

        <DialogActions
          sx={{
            borderTop: "1px solid rgba(255, 255, 255, 0.1)",
            p: 3,
            gap: 2,
          }}
        >
          <Button
            onClick={onClose}
            disabled={processing}
            sx={{
              color: "rgba(255, 255, 255, 0.7)",
              borderColor: "rgba(255, 255, 255, 0.3)",
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handlePayment}
            disabled={!selectedGateway || processing || !invoice}
            variant="contained"
            startIcon={
              processing ? <CircularProgress size={20} /> : <Payment />
            }
            sx={{
              background: "linear-gradient(135deg, #0ea5e9, #38bdf8)",
              px: 4,
            }}
          >
            {processing
              ? "Processing..."
              : `Pay Rs. ${amount?.toLocaleString()}`}
          </Button>
        </DialogActions>
      </motion.div>
    </Dialog>
  );
};

export default PaymentGateway;