import React, { useState } from "react";
import {
  Box,
  Card,
  TextField,
  Button,
  Typography,
  Alert,
  Container,
  Paper,
  Grid,
  CircularProgress,
} from "@mui/material";
import { motion } from "framer-motion";
import { SolarPower, Login } from "@mui/icons-material";
import { Link, useNavigate } from "react-router-dom";

const CustomerLogin = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (error) setError("");
  };

  // In CustomerLogin.jsx - Replace the entire handleSubmit function
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    console.log("Login attempt with:", {
      email: formData.email,
      password: formData.password,
    });

    try {
      const response = await fetch(
        "http://localhost:5000/api/customer/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: formData.email,
            password: formData.password,
          }),
        }
      );

      console.log("Response status:", response.status);

      const responseData = await response.json();
      console.log("Response data:", responseData);

      if (!response.ok) {
        throw new Error(
          responseData.message || `HTTP error! status: ${response.status}`
        );
      }

      console.log("✅ Login successful! Customer:", responseData.customer);

      // Save to localStorage
      localStorage.setItem("customerToken", responseData.token);
      localStorage.setItem(
        "customerData",
        JSON.stringify(responseData.customer)
      );

      // Redirect to customer dashboard
      navigate("/customer/dashboard");
    } catch (err) {
      console.error("Login error:", err);
      setError(err.message || "Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        py: 4,
      }}
    >
      <Container maxWidth="sm">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <Paper
            elevation={24}
            sx={{
              p: 4,
              background: "rgba(15, 23, 42, 0.8)",
              backdropFilter: "blur(20px)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              borderRadius: "20px",
            }}
          >
            {/* Header */}
            <Box sx={{ textAlign: "center", mb: 4 }}>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              >
                <SolarPower
                  sx={{
                    fontSize: 64,
                    color: "#0ea5e9",
                    mb: 2,
                  }}
                />
              </motion.div>
              <Typography
                variant="h3"
                sx={{
                  color: "white",
                  fontWeight: "bold",
                  background: "linear-gradient(135deg, #0ea5e9, #38bdf8)",
                  backgroundClip: "text",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  mb: 1,
                }}
              >
                SolarTechPro
              </Typography>
              <Typography
                variant="h6"
                sx={{ color: "rgba(255, 255, 255, 0.7)" }}
              >
                Customer Portal
              </Typography>
            </Box>

            {/* Login Form */}
            <form onSubmit={handleSubmit}>
              {error && (
                <Alert
                  severity="error"
                  sx={{ mb: 3, background: "rgba(239, 68, 68, 0.1)" }}
                >
                  {error}
                </Alert>
              )}

              <TextField
                fullWidth
                label="Email Address"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
                sx={{
                  mb: 3,
                  "& .MuiInputLabel-root": {
                    color: "rgba(255, 255, 255, 0.7)",
                  },
                  "& .MuiOutlinedInput-root": {
                    "& fieldset": { borderColor: "rgba(255, 255, 255, 0.3)" },
                    "&:hover fieldset": { borderColor: "#0ea5e9" },
                    "&.Mui-focused fieldset": { borderColor: "#0ea5e9" },
                    "& input": { color: "white" },
                  },
                }}
              />

              <TextField
                fullWidth
                label="Password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                required
                sx={{
                  mb: 4,
                  "& .MuiInputLabel-root": {
                    color: "rgba(255, 255, 255, 0.7)",
                  },
                  "& .MuiOutlinedInput-root": {
                    "& fieldset": { borderColor: "rgba(255, 255, 255, 0.3)" },
                    "& input": { color: "white" },
                  },
                }}
              />

              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={loading}
                startIcon={loading ? <CircularProgress size={20} /> : <Login />}
                sx={{
                  py: 1.5,
                  background: "linear-gradient(135deg, #0ea5e9, #38bdf8)",
                  borderRadius: "12px",
                  fontSize: "1.1rem",
                  fontWeight: "bold",
                  mb: 3,
                }}
              >
                {loading ? "Signing In..." : "Sign In to Portal"}
              </Button>
            </form>

            {/* Footer Links */}
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Button
                  component={Link}
                  to="/customer/register"
                  fullWidth
                  variant="outlined"
                  sx={{
                    borderColor: "rgba(255, 255, 255, 0.3)",
                    color: "rgba(255, 255, 255, 0.7)",
                    "&:hover": {
                      borderColor: "#0ea5e9",
                      color: "#0ea5e9",
                    },
                  }}
                >
                  Create Account
                </Button>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Button
                  component={Link}
                  to="/"
                  fullWidth
                  variant="text"
                  sx={{
                    color: "rgba(255, 255, 255, 0.7)",
                    "&:hover": {
                      color: "#0ea5e9",
                    },
                  }}
                >
                  Back to Home
                </Button>
              </Grid>
            </Grid>

            {/* Info Text */}
            <Typography
              variant="body2"
              sx={{
                textAlign: "center",
                mt: 3,
                color: "rgba(255, 255, 255, 0.5)",
              }}
            >
              Access your quotes, track projects, and manage your solar energy
              solutions
            </Typography>
          </Paper>
        </motion.div>
      </Container>
    </Box>
  );
};

export default CustomerLogin;
