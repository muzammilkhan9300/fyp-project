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
  LinearProgress,
  Stepper,
  Step,
  StepLabel,
  Paper,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from "@mui/material";
import {
  ArrowBack,
  CalendarToday,
  LocationOn,
  AttachMoney,
  SolarPower,
  CheckCircle,
  Schedule,
  Build,
  DoneAll,
  Person,
  Email,
  Phone,
  Business,
  Home
} from "@mui/icons-material";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const ProjectDetails = () => {
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { id } = useParams();
  const navigate = useNavigate();

  const projectSteps = [
    { label: 'Planning', status: 'Planning' },
    { label: 'In Progress', status: 'In Progress' },
    { label: 'On Hold', status: 'On Hold' },
    { label: 'Completed', status: 'Completed' },
    { label: 'Cancelled', status: 'Cancelled' }
  ];

  useEffect(() => {
    fetchProjectDetails();
  }, [id]);

  const fetchProjectDetails = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("customerToken");
      const customerData = JSON.parse(localStorage.getItem("customerData"));

      console.log("🔍 Fetching project details for ID:", id);
      console.log("Customer:", customerData?.email);

      const response = await fetch(
        `http://localhost:5000/api/customer/projects/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("📡 Project details response status:", response.status);

      if (response.ok) {
        const data = await response.json();
        console.log("✅ Project details received:", data);
        
        if (data.success && data.project) {
          setProject(data.project);
          setError("");
        } else {
          throw new Error(data.message || "Failed to fetch project");
        }
      } else {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to fetch project details");
      }
    } catch (err) {
      console.error("❌ Error fetching project details:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getStepIcon = (status) => {
    switch (status) {
      case 'Planning': return <Schedule />;
      case 'In Progress': return <Build />;
      case 'Completed': return <DoneAll />;
      case 'On Hold': return <Schedule />;
      case 'Cancelled': return <CheckCircle />;
      default: return <Schedule />;
    }
  };

  const getStatusColor = (status) => {
    const statusLower = (status || '').toLowerCase();
    switch (statusLower) {
      case 'planning': return 'default';
      case 'in progress': return 'primary';
      case 'completed': return 'success';
      case 'on hold': return 'warning';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  const getPriorityColor = (priority) => {
    const priorityLower = (priority || '').toLowerCase();
    switch (priorityLower) {
      case 'low': return 'success';
      case 'medium': return 'warning';
      case 'high': return 'error';
      case 'urgent': return 'error';
      default: return 'default';
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-PK", {
      style: "currency",
      currency: "PKR",
    }).format(amount || 0);
  };

  const formatDate = (date) => {
    if (!date) return 'Not set';
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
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

  if (error && !project) {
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
              Project Details
            </Typography>
          </Box>

          <Alert severity="error" sx={{ background: "rgba(239, 68, 68, 0.1)", color: "white" }}>
            <Typography variant="h6" sx={{ mb: 1, color: "white" }}>
              Failed to Load Project
            </Typography>
            <Typography variant="body2" sx={{ color: "white" }}>
              {error}
            </Typography>
            <Button
              variant="outlined"
              sx={{ mt: 2, color: "white", borderColor: "white" }}
              onClick={fetchProjectDetails}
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
              Project Details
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

        {project && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Grid container spacing={3}>
              {/* Main Project Info */}
              <Grid item xs={12}>
                <Card
                  sx={{
                    background: "rgba(255, 255, 255, 0.05)",
                    borderRadius: "16px",
                    backdropFilter: "blur(10px)",
                  }}
                >
                  <CardContent sx={{ p: 4 }}>
                    {/* Project Header */}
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
                          {project.name || `Project ${project._id?.slice(-6)}`}
                        </Typography>
                        <Typography
                          variant="body1"
                          sx={{ color: "rgba(255, 255, 255, 0.7)" }}
                        >
                          {project.projectNumber && `Project #: ${project.projectNumber}`}
                        </Typography>
                      </Box>
                      <Box sx={{ display: "flex", gap: 1 }}>
                        <Chip
                          label={project.status || "Planning"}
                          color={getStatusColor(project.status)}
                          sx={{ fontWeight: "bold", fontSize: "0.9rem" }}
                        />
                        <Chip
                          label={project.priority || "Medium"}
                          color={getPriorityColor(project.priority)}
                          sx={{ fontWeight: "bold", fontSize: "0.9rem" }}
                        />
                      </Box>
                    </Box>

                    {/* Progress Bar */}
                    <Box sx={{ mb: 4 }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                        <Typography variant="body2" sx={{ color: "rgba(255, 255, 255, 0.7)" }}>
                          Progress
                        </Typography>
                        <Typography variant="body2" sx={{ color: "rgba(255, 255, 255, 0.7)" }}>
                          {project.progress || 0}%
                        </Typography>
                      </Box>
                      <LinearProgress 
                        variant="determinate" 
                        value={project.progress || 0} 
                        sx={{ 
                          height: 10, 
                          borderRadius: 5,
                          backgroundColor: "rgba(255, 255, 255, 0.1)",
                          "& .MuiLinearProgress-bar": {
                            backgroundColor: "#0ea5e9"
                          }
                        }}
                      />
                    </Box>

                    {/* Project Status Stepper */}
                    <Box sx={{ mb: 4 }}>
                      <Typography variant="h6" sx={{ color: "white", mb: 2 }}>
                        Project Timeline
                      </Typography>
                      <Stepper 
                        activeStep={projectSteps.findIndex(step => step.status === project.status)} 
                        alternativeLabel
                        sx={{ 
                          '& .MuiStepLabel-root .Mui-completed': {
                            color: '#10b981',
                          },
                          '& .MuiStepLabel-root .Mui-active': {
                            color: '#0ea5e9',
                          },
                        }}
                      >
                        {projectSteps.map((step) => (
                          <Step key={step.label}>
                            <StepLabel>{step.label}</StepLabel>
                          </Step>
                        ))}
                      </Stepper>
                    </Box>

                    <Divider sx={{ borderColor: "rgba(255, 255, 255, 0.1)", my: 3 }} />

                    {/* Project Details Grid */}
                    <Grid container spacing={3}>
                      {/* Customer Information */}
                      <Grid item xs={12} md={6}>
                        <Paper sx={{ p: 3, background: "rgba(255, 255, 255, 0.05)" }}>
                          <Typography variant="h6" sx={{ color: "white", mb: 3, fontWeight: "bold" }}>
                            <Person sx={{ mr: 1, verticalAlign: 'middle' }} />
                            Customer Information
                          </Typography>
                          <List>
                            <ListItem>
                              <ListItemIcon sx={{ color: '#0ea5e9' }}>
                                <Person />
                              </ListItemIcon>
                              <ListItemText 
                                primary="Name" 
                                secondary={project.customer?.name || "N/A"}
                                primaryTypographyProps={{ color: "rgba(255, 255, 255, 0.7)" }}
                                secondaryTypographyProps={{ color: "white", fontWeight: "bold" }}
                              />
                            </ListItem>
                            <ListItem>
                              <ListItemIcon sx={{ color: '#0ea5e9' }}>
                                <Email />
                              </ListItemIcon>
                              <ListItemText 
                                primary="Email" 
                                secondary={project.customer?.email || "N/A"}
                                primaryTypographyProps={{ color: "rgba(255, 255, 255, 0.7)" }}
                                secondaryTypographyProps={{ color: "white" }}
                              />
                            </ListItem>
                            <ListItem>
                              <ListItemIcon sx={{ color: '#0ea5e9' }}>
                                <Phone />
                              </ListItemIcon>
                              <ListItemText 
                                primary="Phone" 
                                secondary={project.customer?.phone || "N/A"}
                                primaryTypographyProps={{ color: "rgba(255, 255, 255, 0.7)" }}
                                secondaryTypographyProps={{ color: "white" }}
                              />
                            </ListItem>
                            {project.customer?.companyName && (
                              <ListItem>
                                <ListItemIcon sx={{ color: '#0ea5e9' }}>
                                  <Business />
                                </ListItemIcon>
                                <ListItemText 
                                  primary="Company" 
                                  secondary={project.customer.companyName}
                                  primaryTypographyProps={{ color: "rgba(255, 255, 255, 0.7)" }}
                                  secondaryTypographyProps={{ color: "white" }}
                                />
                              </ListItem>
                            )}
                          </List>
                        </Paper>
                      </Grid>

                      {/* Project Details */}
                      <Grid item xs={12} md={6}>
                        <Paper sx={{ p: 3, background: "rgba(255, 255, 255, 0.05)" }}>
                          <Typography variant="h6" sx={{ color: "white", mb: 3, fontWeight: "bold" }}>
                            <CalendarToday sx={{ mr: 1, verticalAlign: 'middle' }} />
                            Project Details
                          </Typography>
                          <List>
                            <ListItem>
                              <ListItemIcon sx={{ color: '#0ea5e9' }}>
                                <CalendarToday />
                              </ListItemIcon>
                              <ListItemText 
                                primary="Start Date" 
                                secondary={formatDate(project.startDate)}
                                primaryTypographyProps={{ color: "rgba(255, 255, 255, 0.7)" }}
                                secondaryTypographyProps={{ color: "white" }}
                              />
                            </ListItem>
                            <ListItem>
                              <ListItemIcon sx={{ color: '#0ea5e9' }}>
                                <CalendarToday />
                              </ListItemIcon>
                              <ListItemText 
                                primary="End Date" 
                                secondary={formatDate(project.endDate)}
                                primaryTypographyProps={{ color: "rgba(255, 255, 255, 0.7)" }}
                                secondaryTypographyProps={{ color: "white" }}
                              />
                            </ListItem>
                            <ListItem>
                              <ListItemIcon sx={{ color: '#0ea5e9' }}>
                                <AttachMoney />
                              </ListItemIcon>
                              <ListItemText 
                                primary="Budget" 
                                secondary={formatCurrency(project.budget)}
                                primaryTypographyProps={{ color: "rgba(255, 255, 255, 0.7)" }}
                                secondaryTypographyProps={{ color: "#10b981", fontWeight: "bold" }}
                              />
                            </ListItem>
                            <ListItem>
                              <ListItemIcon sx={{ color: '#0ea5e9' }}>
                                <SolarPower />
                              </ListItemIcon>
                              <ListItemText 
                                primary="System Size" 
                                secondary={`${project.systemSize || 0} kW`}
                                primaryTypographyProps={{ color: "rgba(255, 255, 255, 0.7)" }}
                                secondaryTypographyProps={{ color: "white" }}
                              />
                            </ListItem>
                          </List>
                        </Paper>
                      </Grid>

                      {/* Location Information */}
                      <Grid item xs={12}>
                        <Paper sx={{ p: 3, background: "rgba(255, 255, 255, 0.05)" }}>
                          <Typography variant="h6" sx={{ color: "white", mb: 3, fontWeight: "bold" }}>
                            <LocationOn sx={{ mr: 1, verticalAlign: 'middle' }} />
                            Location Information
                          </Typography>
                          <Box sx={{ p: 2 }}>
                            <Typography variant="body1" sx={{ color: "white" }}>
                              <Home sx={{ mr: 1, verticalAlign: 'middle' }} />
                              {project.location?.address || project.customer?.address || "Address not provided"}
                            </Typography>
                            {project.location?.city && (
                              <Typography variant="body2" sx={{ color: "rgba(255, 255, 255, 0.7)", mt: 1 }}>
                                {project.location.city}, {project.location.state} {project.location.zipCode}
                              </Typography>
                            )}
                          </Box>
                        </Paper>
                      </Grid>

                      {/* System Details */}
                      {project.systemDetails && (
                        <Grid item xs={12}>
                          <Paper sx={{ p: 3, background: "rgba(255, 255, 255, 0.05)" }}>
                            <Typography variant="h6" sx={{ color: "white", mb: 3, fontWeight: "bold" }}>
                              <SolarPower sx={{ mr: 1, verticalAlign: 'middle' }} />
                              System Details
                            </Typography>
                            <TableContainer>
                              <Table>
                                <TableHead>
                                  <TableRow>
                                    <TableCell sx={{ color: "white", fontWeight: "bold" }}>Component</TableCell>
                                    <TableCell sx={{ color: "white", fontWeight: "bold" }}>Details</TableCell>
                                  </TableRow>
                                </TableHead>
                                <TableBody>
                                  <TableRow>
                                    <TableCell sx={{ color: "rgba(255, 255, 255, 0.7)" }}>Panel Count</TableCell>
                                    <TableCell sx={{ color: "white" }}>{project.systemDetails.panelCount || 0}</TableCell>
                                  </TableRow>
                                  <TableRow>
                                    <TableCell sx={{ color: "rgba(255, 255, 255, 0.7)" }}>Inverter Size</TableCell>
                                    <TableCell sx={{ color: "white" }}>{project.systemDetails.inverterSize || 0} kW</TableCell>
                                  </TableRow>
                                  <TableRow>
                                    <TableCell sx={{ color: "rgba(255, 255, 255, 0.7)" }}>Battery Count</TableCell>
                                    <TableCell sx={{ color: "white" }}>{project.systemDetails.batteryCount || 0}</TableCell>
                                  </TableRow>
                                  {project.systemDetails.monthlySavings > 0 && (
                                    <TableRow>
                                      <TableCell sx={{ color: "rgba(255, 255, 255, 0.7)" }}>Monthly Savings</TableCell>
                                      <TableCell sx={{ color: "#10b981", fontWeight: "bold" }}>
                                        {formatCurrency(project.systemDetails.monthlySavings)}
                                      </TableCell>
                                    </TableRow>
                                  )}
                                </TableBody>
                              </Table>
                            </TableContainer>
                          </Paper>
                        </Grid>
                      )}

                      {/* Notes */}
                      {(project.installerNotes || project.customerNotes) && (
                        <Grid item xs={12}>
                          <Paper sx={{ p: 3, background: "rgba(255, 255, 255, 0.05)" }}>
                            <Typography variant="h6" sx={{ color: "white", mb: 3, fontWeight: "bold" }}>
                              Project Notes
                            </Typography>
                            {project.installerNotes && (
                              <Box sx={{ mb: 2 }}>
                                <Typography variant="subtitle2" sx={{ color: "#0ea5e9", mb: 1 }}>
                                  Installer Notes
                                </Typography>
                                <Typography variant="body1" sx={{ color: "rgba(255, 255, 255, 0.8)" }}>
                                  {project.installerNotes}
                                </Typography>
                              </Box>
                            )}
                            {project.customerNotes && (
                              <Box>
                                <Typography variant="subtitle2" sx={{ color: "#0ea5e9", mb: 1 }}>
                                  Customer Notes
                                </Typography>
                                <Typography variant="body1" sx={{ color: "rgba(255, 255, 255, 0.8)" }}>
                                  {project.customerNotes}
                                </Typography>
                              </Box>
                            )}
                          </Paper>
                        </Grid>
                      )}
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </motion.div>
        )}
      </Container>
    </Box>
  );
};

export default ProjectDetails;