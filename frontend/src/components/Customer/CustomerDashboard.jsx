// src/components/Customer/CustomerDashboard.jsx
import React, { useState, useEffect } from "react";
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  Alert,
  Avatar,
  Divider,
} from "@mui/material";
import { motion } from "framer-motion";
import {
  Receipt,
  Assignment,
  TrendingUp,
  Person,
  Logout,
  Visibility,
  CheckCircle,
  Cancel,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

const CustomerDashboard = () => {
  const [customer, setCustomer] = useState(null);
  const [quotes, setQuotes] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchCustomerData();
  }, []);


  

  //   const fetchCustomerData = async () => {
  //   try {
  //     setLoading(true);
  //     const customerData = localStorage.getItem("customerData");
  //     const token = localStorage.getItem("customerToken");

  //     console.log("🔍 DEBUG - Raw customerData from localStorage:", customerData);
  //     console.log("🔍 DEBUG - Token exists:", !!token);

  //     if (!customerData || !token) {
  //       throw new Error("No customer data or token found. Please log in again.");
  //     }

  //     let parsedCustomer;
  //     try {
  //       parsedCustomer = JSON.parse(customerData);
  //       console.log("🔍 DEBUG - Parsed customer data:", parsedCustomer);
  //     } catch (parseError) {
  //       console.error("❌ Error parsing customer data:", parseError);
  //       throw new Error("Invalid customer data. Please log in again.");
  //     }

  //     setCustomer(parsedCustomer);

  //     const customerId = parsedCustomer._id || parsedCustomer.id;
  //     const customerEmail = parsedCustomer.email;

  //     console.log("👤 Loading data for customer:", { customerId, customerEmail, name: parsedCustomer.name });

  //     // Fetch quotes and projects only
  //     await Promise.all([
  //       fetchQuotes(customerId, customerEmail),
  //       fetchProjects(customerId, customerEmail),
  //     ]);

  //   } catch (err) {
  //     console.error("❌ Error loading customer data:", err);
  //     setError(err.message);

  //     // If there's an authentication issue, redirect to login
  //     if (err.message.includes("log in")) {
  //       setTimeout(() => {
  //         navigate("/customer/login");
  //       }, 2000);
  //     }
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // Add this function to fetch fresh customer data from API
  const fetchFreshCustomerData = async () => {
    try {
      const token = localStorage.getItem("customerToken");

      if (!token) {
        throw new Error("No authentication token");
      }

      const response = await fetch(
        "http://localhost:5000/api/customer/auth/me",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.customer) {
          console.log("✅ Fresh customer data fetched:", data.customer);
          // Update localStorage with fresh data
          localStorage.setItem("customerData", JSON.stringify(data.customer));
          setCustomer(data.customer);
          return data.customer;
        }
      }
      throw new Error("Failed to fetch customer data");
    } catch (error) {
      console.error("❌ Error fetching fresh customer data:", error);
      throw error;
    }
  };

  // Update fetchCustomerData to use the fallback
  const fetchCustomerData = async () => {
    try {
      setLoading(true);
      const customerData = localStorage.getItem("customerData");
      const token = localStorage.getItem("customerToken");

      console.log(
        "🔍 DEBUG - Raw customerData from localStorage:",
        customerData
      );

      if (!customerData || !token) {
        throw new Error(
          "No customer data or token found. Please log in again."
        );
      }

      let parsedCustomer;
      try {
        parsedCustomer = JSON.parse(customerData);
        console.log("🔍 DEBUG - Parsed customer data:", parsedCustomer);
      } catch (parseError) {
        console.error("❌ Error parsing customer data:", parseError);
        // Try to fetch fresh data if parsing fails
        parsedCustomer = await fetchFreshCustomerData();
      }

      // If customer data doesn't have name, try to fetch fresh data
      if (!parsedCustomer?.name) {
        console.log("🔄 Customer data missing name, fetching fresh data...");
        parsedCustomer = await fetchFreshCustomerData();
      }

      setCustomer(parsedCustomer);

      const customerId = parsedCustomer._id || parsedCustomer.id;
      const customerEmail = parsedCustomer.email;

      console.log("👤 Loading data for customer:", {
        customerId,
        customerEmail,
        name: parsedCustomer.name,
        hasName: !!parsedCustomer.name,
      });

      // Fetch quotes and projects
      await Promise.all([
        fetchQuotes(customerId, customerEmail),
        fetchProjects(customerId, customerEmail),
      ]);
    } catch (err) {
      console.error("❌ Error loading customer data:", err);
      setError(err.message);

      // If there's an authentication issue, redirect to login
      if (err.message.includes("log in") || err.message.includes("token")) {
        setTimeout(() => {
          navigate("/customer/login");
        }, 2000);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchQuotes = async (customerId, customerEmail) => {
    try {
      const token = localStorage.getItem("customerToken");

      if (!token) {
        throw new Error("No authentication token found");
      }

      console.log("🔄 Fetching quotes for customer:", customerEmail);

      // Use the new customer-specific endpoint with authentication
      const response = await fetch(
        `http://localhost:5000/api/customer/quotes`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("📡 Quotes API Response status:", response.status);

      if (response.ok) {
        const data = await response.json();
        console.log("✅ Quotes API response:", data);

        // Handle the new response format { success: true, quotes: [], count: number }
        if (data.success && Array.isArray(data.quotes)) {
          console.log(
            "✅ Quotes fetched successfully:",
            data.quotes.length,
            "quotes"
          );
          setQuotes(data.quotes);
        } else if (Array.isArray(data)) {
          // Fallback: if response is directly an array (old format)
          console.log(
            "✅ Quotes fetched (array format):",
            data.length,
            "quotes"
          );
          setQuotes(data);
        } else {
          console.error("❌ Unexpected quotes response format:", data);
          setQuotes([]);
          setError("Unexpected response format from server");
        }
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error("❌ Quotes API error:", response.status, errorData);
        throw new Error(
          errorData.message ||
            `Failed to fetch quotes (Status: ${response.status})`
        );
      }
    } catch (err) {
      console.error("🚨 Error fetching quotes:", err);
      setQuotes([]);
      setError(
        err.message || "Failed to load quotes. Please try refreshing the page."
      );
    }
  };

  const fetchProjects = async (customerId, customerEmail) => {
    try {
      const token = localStorage.getItem("customerToken");

      console.log("🔄 Fetching projects for customer:", customerEmail);

      // Use customer-specific endpoint with authentication
      const response = await fetch(
        `http://localhost:5000/api/customer/projects`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("📡 Projects API Response status:", response.status);

      if (response.ok) {
        const data = await response.json();
        console.log("✅ Projects API response:", data);

        // Handle the new response format
        if (data.success && Array.isArray(data.projects)) {
          console.log(
            "✅ Projects fetched successfully:",
            data.projects.length,
            "projects"
          );
          setProjects(data.projects);
        } else if (Array.isArray(data)) {
          // Fallback: if response is directly an array
          console.log(
            "✅ Projects fetched (array format):",
            data.length,
            "projects"
          );
          setProjects(data);
        } else {
          console.error("❌ Unexpected projects response format:", data);
          setProjects([]);
        }
      } else {
        console.log("📝 No projects found or API not available");
        setProjects([]);
      }
    } catch (err) {
      console.error("🚨 Error fetching projects:", err);
      setProjects([]);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("customerToken");
    localStorage.removeItem("customerData");
    navigate("/customer/login");
  };

  const handleQuoteAction = async (quoteId, action) => {
  try {
    const token = localStorage.getItem("customerToken");
    const customerData = JSON.parse(localStorage.getItem("customerData"));
    
    console.log(`🔄 ${action} quote:`, quoteId);
    console.log(`👤 Customer data:`, customerData);

    const response = await fetch(
      `http://localhost:5000/api/customer/quotes/${quoteId}/${action}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    console.log("📡 Quote action response status:", response.status);

    if (response.ok) {
      const data = await response.json();
      console.log(`✅ Quote ${action} successful:`, data);
      
      if (data.success) {
        // CRITICAL FIX: Refresh BOTH quotes AND projects
        console.log("🔄 Refreshing quotes and projects...");
        
        // Get fresh customer data
        const customerData = JSON.parse(localStorage.getItem("customerData"));
        const customerId = customerData._id;
        const customerEmail = customerData.email;
        
        // Refresh both quotes and projects
        await fetchQuotes(customerId, customerEmail);
        await fetchProjects(customerId, customerEmail); // THIS WAS MISSING!
        
        setError("");
        
        // Show success message
        if (data.project) {
          alert(`${data.message}\nProject Number: ${data.project.projectNumber}`);
        } else {
          alert(data.message);
        }
      } else {
        throw new Error(data.message || `Failed to ${action} quote`);
      }
    } else {
      const errorData = await response.json().catch(() => ({}));
      console.error("❌ API error response:", errorData);
      throw new Error(errorData.message || `Failed to ${action} quote (Status: ${response.status})`);
    }
  } catch (err) {
    console.error("❌ Quote action error:", err);
    setError(err.message);
  }
};

  const getStatusColor = (status) => {
    const colors = {
      draft: "default",
      sent: "primary",
      accept: "success",
      reject: "error",
      expired: "warning",
    };
    return colors[status] || "default";
  };

  const getProjectStatusColor = (status) => {
  if (!status) return "default";
  
  // Normalize the status
  const normalizedStatus = String(status).toLowerCase().trim();
  
  const colorMap = {
    'planning': 'default',
    'in progress': 'primary',
    'inprogress': 'primary',
    'completed': 'success',
    'on hold': 'warning',
    'onhold': 'warning',
    'cancelled': 'error',
  };
  
  return colorMap[normalizedStatus] || 'default';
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

  return (
    <Box
      sx={{
        p: 3,
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
      }}
    >
      {/* Navigation Menu */}
      <Box sx={{ mb: 4 }}>
        <Grid container spacing={2} justifyContent="center">
          <Grid item>
            <Button
              variant="contained"
              onClick={() => navigate("/customer/dashboard")}
              sx={{
                background: "linear-gradient(135deg, #0ea5e9, #3b82f6)",
                borderRadius: "20px",
                px: 3,
              }}
            >
              Dashboard
            </Button>
          </Grid>
          {/* <Grid item>
            <Button
              variant="outlined"
              onClick={() => navigate("/customer/quotes")}
              sx={{
                borderColor: "rgba(255, 255, 255, 0.3)",
                color: "rgba(255, 255, 255, 0.7)",
                borderRadius: "20px",
                px: 3,
                "&:hover": {
                  borderColor: "#0ea5e9",
                  color: "#0ea5e9",
                },
              }}
            >
              My Quotes
            </Button>
          </Grid> */}
        </Grid>
      </Box>

      {/* Header */}
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 4,
          }}
        >
          <Box>
            <Typography
              variant="h3"
              sx={{ color: "white", fontWeight: "bold", mb: 1 }}
            >
              Customer Portal
            </Typography>
            <Typography variant="h6" sx={{ color: "rgba(255, 255, 255, 0.7)" }}>
              Welcome back,{" "}
              {customer?.name || customer?.email || "Valued Customer"}!
            </Typography>

            {/* Debug info - remove in production */}
            {process.env.NODE_ENV === "development" && customer && (
              <Typography
                variant="caption"
                sx={{ color: "rgba(255, 255, 255, 0.5)" }}
              >
                Customer ID: {customer._id} | Email: {customer.email}
              </Typography>
            )}
          </Box>

          <Button
            variant="outlined"
            startIcon={<Logout />}
            onClick={handleLogout}
            sx={{
              borderColor: "rgba(255, 255, 255, 0.3)",
              color: "rgba(255, 255, 255, 0.7)",
              "&:hover": {
                borderColor: "#ef4444",
                color: "#ef4444",
              },
            }}
          >
            Logout
          </Button>
        </Box>
      </motion.div>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 3, background: "rgba(239, 68, 68, 0.1)" }}
          onClose={() => setError("")}
        >
          {error}
        </Alert>
      )}

      {/* Stats Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {/* Quotes Card */}
          <Grid item xs={12} sm={6} md={4}>
            <Card
              sx={{
                background: "linear-gradient(135deg, #0ea5e9, #38bdf8)",
                borderRadius: "16px",
                color: "white",
                height: "100%",
              }}
            >
              <CardContent>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Box>
                    <Typography variant="h4" fontWeight="bold">
                      {quotes.length}
                    </Typography>
                    <Typography variant="h6">Quotes</Typography>
                    <Typography variant="caption" sx={{ opacity: 0.8 }}>
                      {quotes.filter((q) => q.status === "sent").length} pending
                    </Typography>
                  </Box>
                  <Receipt sx={{ fontSize: 48, opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Projects Card */}
          <Grid item xs={12} sm={6} md={4}>
            <Card
              sx={{
                background: "linear-gradient(135deg, #10b981, #34d399)",
                borderRadius: "16px",
                color: "white",
                height: "100%",
              }}
            >
              <CardContent>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Box>
                    <Typography variant="h4" fontWeight="bold">
                      {projects.length}
                    </Typography>
                    <Typography variant="h6">Projects</Typography>
                    <Typography variant="caption" sx={{ opacity: 0.8 }}>
                      {
                        projects.filter((p) => p.status === "in-progress")
                          .length
                      }{" "}
                      active
                    </Typography>
                  </Box>
                  <Assignment sx={{ fontSize: 48, opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Accepted Quotes Card */}
          <Grid item xs={12} sm={6} md={4}>
            <Card
              sx={{
                background: "linear-gradient(135deg, #8b5cf6, #a78bfa)",
                borderRadius: "16px",
                color: "white",
                height: "100%",
              }}
            >
              <CardContent>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Box>
                    <Typography variant="h4" fontWeight="bold">
                      {quotes.filter((q) => q.status === "accepted").length}
                    </Typography>
                    <Typography variant="h6">Accepted</Typography>
                    <Typography variant="caption" sx={{ opacity: 0.8 }}>
                      Ready to proceed
                    </Typography>
                  </Box>
                  <TrendingUp sx={{ fontSize: 48, opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </motion.div>

      <Grid container spacing={4}>
        {/* Quotes Section */}
        <Grid item xs={12} lg={8}>
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <Card
              sx={{
                background: "rgba(255, 255, 255, 0.05)",
                borderRadius: "16px",
                backdropFilter: "blur(10px)",
              }}
            >
              <CardContent>
                <Typography
                  variant="h5"
                  sx={{ color: "white", mb: 3, fontWeight: "bold" }}
                >
                  Your Quotes
                </Typography>

                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                          Quote #
                        </TableCell>
                        <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                          System Size
                        </TableCell>
                        <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                          Amount
                        </TableCell>
                        <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                          Status
                        </TableCell>
                        <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                          Date
                        </TableCell>
                        <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                          Actions
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {quotes.map((quote) => (
                        <TableRow key={quote._id} hover>
                          <TableCell
                            sx={{ color: "#0ea5e9", fontWeight: "bold" }}
                          >
                            {quote.quoteNumber || `Q-${quote._id?.slice(-6)}`}
                          </TableCell>
                          <TableCell sx={{ color: "white" }}>
                            {quote.systemSize ||
                              quote.systemDetails?.systemSize ||
                              "N/A"}{" "}
                            kW
                          </TableCell>
                          <TableCell
                            sx={{ color: "#10b981", fontWeight: "bold" }}
                          >
                            {formatCurrency(
                              quote.totalAmount || quote.totalPrice
                            )}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={(quote.status || "draft").toUpperCase()}
                              color={getStatusColor(quote.status)}
                              size="small"
                            />
                          </TableCell>
                          <TableCell sx={{ color: "rgba(255, 255, 255, 0.7)" }}>
                            {new Date(
                              quote.createdAt || Date.now()
                            ).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <Box
                              sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}
                            >
                              <Button
                                size="small"
                                startIcon={<Visibility />}
                                sx={{ color: "#0ea5e9" }}
                                onClick={() =>
                                  navigate(`/customer/quotes/${quote._id}`)
                                }
                              >
                                View
                              </Button>

                              {quote.status === "sent" && (
                                <>
                                  <Button
                                    size="small"
                                    startIcon={<CheckCircle />}
                                    sx={{
                                      color: "#10b981",
                                      border: "1px solid #10b981",
                                    }}
                                    onClick={() =>
                                      handleQuoteAction(quote._id, "accept")
                                    }
                                  >
                                    Accept
                                  </Button>
                                  <Button
                                    size="small"
                                    startIcon={<Cancel />}
                                    sx={{
                                      color: "#ef4444",
                                      border: "1px solid #ef4444",
                                    }}
                                    onClick={() =>
                                      handleQuoteAction(quote._id, "reject")
                                    }
                                  >
                                    Reject
                                  </Button>
                                </>
                              )}
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>

                {quotes.length === 0 && (
                  <Box sx={{ textAlign: "center", py: 4 }}>
                    <Receipt
                      sx={{
                        fontSize: 64,
                        color: "rgba(255, 255, 255, 0.3)",
                        mb: 2,
                      }}
                    />
                    <Typography
                      variant="h6"
                      sx={{ color: "rgba(255, 255, 255, 0.7)" }}
                    >
                      No quotes yet
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{ color: "rgba(255, 255, 255, 0.5)" }}
                    >
                      Your quotes will appear here once sent by our team
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        {/* Projects & Profile Sidebar */}
        <Grid item xs={12} lg={4}>
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            {/* Projects Card */}
            <Card
              sx={{
                background: "rgba(255, 255, 255, 0.05)",
                borderRadius: "16px",
                mb: 3,
                backdropFilter: "blur(10px)",
              }}
            >
              <CardContent>
                <Typography
                  variant="h5"
                  sx={{ color: "white", mb: 3, fontWeight: "bold" }}
                >
                  Your Projects
                </Typography>
                {projects.map((project) => (
                  <Box
                    key={project._id}
                    sx={{
                      mb: 2,
                      p: 2,
                      background: "rgba(255, 255, 255, 0.05)",
                      borderRadius: "8px",
                      border: "1px solid rgba(255, 255, 255, 0.1)",
                      cursor: "pointer",
                      transition: "all 0.3s ease",
                      "&:hover": {
                        background: "rgba(255, 255, 255, 0.1)",
                        transform: "translateY(-2px)",
                      },
                    }}
                    onClick={() =>{
                      console.log("📤 Navigating to project:", project._id);
                      navigate(`/customer/projects/${project._id}`)
                    }}
                  >
                    <Typography
                      variant="body1"
                      sx={{ color: "white", fontWeight: "bold", mb: 1 }}
                    >
                      {project.name ||
                        project.projectNumber ||
                        `Project ${project._id?.slice(-6)}`}
                    </Typography>

                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 1,
                      }}
                    >
                      <Chip
                        label={project.status || "Planning"}
                        color={getProjectStatusColor(project.status)}
                        size="small"
                      />
                      {project.budget && (
                        <Typography
                          variant="body2"
                          sx={{ color: "#10b981", fontWeight: "bold" }}
                        >
                          {formatCurrency(project.budget)}
                        </Typography>
                      )}
                    </Box>

                    <Typography
                      variant="body2"
                      sx={{
                        color: "rgba(255, 255, 255, 0.7)",
                        fontSize: "0.8rem",
                      }}
                    >
                      {project.projectNumber || "No project number"}
                    </Typography>

                    {project.startDate && (
                      <Typography
                        variant="body2"
                        sx={{
                          color: "rgba(255, 255, 255, 0.5)",
                          fontSize: "0.7rem",
                        }}
                      >
                        Started:{" "}
                        {new Date(project.startDate).toLocaleDateString()}
                      </Typography>
                    )}
                  </Box>
                ))}
                {projects.length === 0 && (
                  <Box sx={{ textAlign: "center", py: 2 }}>
                    <Assignment
                      sx={{
                        fontSize: 48,
                        color: "rgba(255, 255, 255, 0.3)",
                        mb: 1,
                      }}
                    />
                    <Typography
                      variant="body2"
                      sx={{ color: "rgba(255, 255, 255, 0.5)" }}
                    >
                      No active projects
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>

            {/* Profile Card */}
            <Card
              sx={{
                background: "rgba(255, 255, 255, 0.05)",
                borderRadius: "16px",
                backdropFilter: "blur(10px)",
              }}
            >
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
                  <Avatar
                    sx={{
                      width: 60,
                      height: 60,
                      background: "linear-gradient(135deg, #0ea5e9, #38bdf8)",
                      mr: 2,
                    }}
                  >
                    <Person />
                  </Avatar>
                  <Box>
                    <Typography
                      variant="h6"
                      sx={{ color: "white", fontWeight: "bold" }}
                    >
                      {customer?.name || "Customer"}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{ color: "rgba(255, 255, 255, 0.7)" }}
                    >
                      {customer?.email || "No email"}
                    </Typography>
                  </Box>
                </Box>
                <Divider
                  sx={{ borderColor: "rgba(255, 255, 255, 0.1)", mb: 2 }}
                />
                <Box sx={{ mb: 2 }}>
                  <Typography
                    variant="body2"
                    sx={{ color: "rgba(255, 255, 255, 0.7)" }}
                  >
                    Customer ID
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ color: "white", fontFamily: "monospace" }}
                  >
                    {customer?._id?.slice(-8) || "N/A"}
                  </Typography>
                </Box>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<Person />}
                  onClick={() => navigate("/customer/profile/edit")}
                  sx={{
                    borderColor: "rgba(255, 255, 255, 0.3)",
                    color: "rgba(255, 255, 255, 0.7)",
                    "&:hover": {
                      borderColor: "#0ea5e9",
                      color: "#0ea5e9",
                    },
                  }}
                >
                  Edit Profile
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CustomerDashboard;
