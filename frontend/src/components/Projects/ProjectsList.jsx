// components/Projects/ProjectsList.jsx
import React, { useState, useEffect } from "react";
import { Menu, ListItemIcon } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { MoreVert, Edit, Visibility, Delete } from "@mui/icons-material";
import {
  Box,
  Grid,
  Typography,
  TextField,
  MenuItem,
  Button,
  Chip,
  CircularProgress,
  Alert,
  IconButton,
  Tooltip,
} from "@mui/material";
import {
  Add,
  FilterList,
  Refresh,
  ViewModule,
  ViewList,
} from "@mui/icons-material";
import ProjectCard from "./ProjectCard";
import ProjectForm from "./ProjectForm";
import { motion, AnimatePresence } from "framer-motion";

const ProjectsList = () => {
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    status: "",
    priority: "",
    search: "",
  });
  const [viewMode, setViewMode] = useState("grid"); // 'grid' or 'list'
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  const handleMenuOpen = (event, project) => {
    setAnchorEl(event.currentTarget);
    setSelectedProject(project);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedProject(null);
  };

  const handleViewDetails = (project) => {
    console.log("Navigating to:", `/admin/projects/${project._id}`);
    console.log("Project ID:", project._id);
    navigate(`/admin/projects/${project._id}`);
    handleMenuClose();
  };

  const handleEdit = (project) => {
    // You can implement quick edit or navigate to edit page
    setEditingProject(project);
    setShowForm(true);
    handleMenuClose();
  };

  const handleDelete = async (project) => {
    if (window.confirm(`Are you sure you want to delete "${project.name}"?`)) {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch(
          `http://localhost:5000/api/projects/${project._id}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) throw new Error("Failed to delete project");

        fetchProjects(); // Refresh the list
      } catch (err) {
        setError(err.message);
      }
    }
    handleMenuClose();
  };

  // Fetch projects
  const fetchProjects = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:5000/api/projects", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error("Failed to fetch projects");

      const data = await response.json();
      setProjects(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // Filter projects based on filters
  const filteredProjects = projects.filter((project) => {
    const matchesStatus = !filters.status || project.status === filters.status;
    const matchesPriority =
      !filters.priority || project.priority === filters.priority;
    const matchesSearch =
      !filters.search ||
      project.name.toLowerCase().includes(filters.search.toLowerCase()) ||
      project.description
        ?.toLowerCase()
        .includes(filters.search.toLowerCase()) ||
      project.lead?.name.toLowerCase().includes(filters.search.toLowerCase());

    return matchesStatus && matchesPriority && matchesSearch;
  });

  const statusCounts = projects.reduce((acc, project) => {
    acc[project.status] = (acc[project.status] || 0) + 1;
    return acc;
  }, {});

  // const handleEdit = (project) => {
  //   setEditingProject(project);
  //   setShowForm(true);
  // };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingProject(null);
    fetchProjects(); // Refresh the list
  };

  const getStatusColor = (status) => {
    const colors = {
      Planning: "#3B82F6",
      "In Progress": "#F59E0B",
      "On Hold": "#6B7280",
      Completed: "#10B981",
      Cancelled: "#EF4444",
    };
    return colors[status] || "#6B7280";
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "50vh",
        }}
      >
        <CircularProgress sx={{ color: "#0ea5e9" }} />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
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
            variant="h4"
            sx={{ color: "white", fontWeight: "bold", mb: 1 }}
          >
            Projects Management
          </Typography>
          <Typography
            variant="body1"
            sx={{ color: "rgba(255, 255, 255, 0.7)" }}
          >
            Manage your solar installation projects ({filteredProjects.length}{" "}
            projects)
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setShowForm(true)}
          sx={{
            background: "linear-gradient(135deg, #0ea5e9 0%, #3b82f6 100%)",
            borderRadius: 2,
            px: 3,
            py: 1,
            fontWeight: "bold",
            "&:hover": {
              background: "linear-gradient(135deg, #0284c7 0%, #2563eb 100%)",
            },
          }}
        >
          New Project
        </Button>
      </Box>

      {/* Status Overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box
          sx={{
            display: "flex",
            gap: 2,
            mb: 3,
            flexWrap: "wrap",
            background: "rgba(255, 255, 255, 0.05)",
            borderRadius: 2,
            p: 2,
          }}
        >
          {Object.entries(statusCounts).map(([status, count]) => (
            <Box
              key={status}
              sx={{ display: "flex", alignItems: "center", gap: 1 }}
            >
              <Box
                sx={{
                  width: 12,
                  height: 12,
                  borderRadius: "50%",
                  backgroundColor: getStatusColor(status),
                }}
              />
              <Typography
                variant="body2"
                sx={{ color: "rgba(255, 255, 255, 0.7)" }}
              >
                {status}:
              </Typography>
              <Typography
                variant="body2"
                sx={{ color: "white", fontWeight: "bold" }}
              >
                {count}
              </Typography>
            </Box>
          ))}
        </Box>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <Box
          sx={{
            display: "flex",
            gap: 2,
            mb: 3,
            flexWrap: "wrap",
            background: "rgba(255, 255, 255, 0.05)",
            borderRadius: 2,
            p: 2,
          }}
        >
          <TextField
            size="small"
            placeholder="Search projects..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            sx={{
              minWidth: 200,
              "& .MuiOutlinedInput-root": {
                color: "white",
                "& fieldset": { borderColor: "rgba(255, 255, 255, 0.3)" },
                "&:hover fieldset": { borderColor: "rgba(255, 255, 255, 0.5)" },
              },
            }}
          />

          <TextField
            select
            size="small"
            label="Status"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            sx={{
              minWidth: 150,
              "& .MuiOutlinedInput-root": {
                color: "white",
                "& fieldset": { borderColor: "rgba(255, 255, 255, 0.3)" },
              },
              "& .MuiInputLabel-root": { color: "rgba(255, 255, 255, 0.7)" },
            }}
          >
            <MenuItem value="">All Status</MenuItem>
            <MenuItem value="Planning">Planning</MenuItem>
            <MenuItem value="In Progress">In Progress</MenuItem>
            <MenuItem value="On Hold">On Hold</MenuItem>
            <MenuItem value="Completed">Completed</MenuItem>
            <MenuItem value="Cancelled">Cancelled</MenuItem>
          </TextField>

          <TextField
            select
            size="small"
            label="Priority"
            value={filters.priority}
            onChange={(e) =>
              setFilters({ ...filters, priority: e.target.value })
            }
            sx={{
              minWidth: 150,
              "& .MuiOutlinedInput-root": {
                color: "white",
                "& fieldset": { borderColor: "rgba(255, 255, 255, 0.3)" },
              },
              "& .MuiInputLabel-root": { color: "rgba(255, 255, 255, 0.7)" },
            }}
          >
            <MenuItem value="">All Priority</MenuItem>
            <MenuItem value="Low">Low</MenuItem>
            <MenuItem value="Medium">Medium</MenuItem>
            <MenuItem value="High">High</MenuItem>
            <MenuItem value="Urgent">Urgent</MenuItem>
          </TextField>

          <Box sx={{ flex: 1 }} />

          <Tooltip title="Refresh">
            <IconButton onClick={fetchProjects} sx={{ color: "#0ea5e9" }}>
              <Refresh />
            </IconButton>
          </Tooltip>

          <Tooltip title={viewMode === "grid" ? "List View" : "Grid View"}>
            <IconButton
              onClick={() => setViewMode(viewMode === "grid" ? "list" : "grid")}
              sx={{ color: "#0ea5e9" }}
            >
              {viewMode === "grid" ? <ViewList /> : <ViewModule />}
            </IconButton>
          </Tooltip>
        </Box>
      </motion.div>

      {/* Error Alert */}
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2, background: "rgba(239, 68, 68, 0.1)", color: "white" }}
        >
          {error}
        </Alert>
      )}

      {/* Projects Grid */}
      <AnimatePresence>
        {filteredProjects.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Box
              sx={{
                textAlign: "center",
                py: 8,
                background: "rgba(255, 255, 255, 0.05)",
                borderRadius: 2,
              }}
            >
              <Typography
                variant="h6"
                sx={{ color: "rgba(255, 255, 255, 0.7)", mb: 1 }}
              >
                No projects found
              </Typography>
              <Typography
                variant="body2"
                sx={{ color: "rgba(255, 255, 255, 0.5)" }}
              >
                {projects.length === 0
                  ? "Create your first project to get started!"
                  : "Try adjusting your filters"}
              </Typography>
            </Box>
          </motion.div>
        ) : (
          <Grid container spacing={3}>
            {filteredProjects.map((project, index) => (
              <Grid
                item
                xs={12}
                md={viewMode === "grid" ? 6 : 12}
                lg={viewMode === "grid" ? 4 : 12}
                key={project._id}
              >
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                >
                  <ProjectCard
                    project={project}
                    onEdit={handleEdit}
                    onMenuOpen={handleMenuOpen}
                  />
                </motion.div>
              </Grid>
            ))}
          </Grid>
        )}
      </AnimatePresence>

      {/* Project Form Modal */}
      <AnimatePresence>
        {showForm && (
          <ProjectForm
            project={editingProject}
            open={showForm}
            onClose={handleFormClose}
          />
        )}
      </AnimatePresence>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: {
            background: "rgba(15, 23, 42, 0.95)",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(255, 255, 255, 0.2)",
          },
        }}
      >
        <MenuItem onClick={() => handleViewDetails(selectedProject)}>
          <ListItemIcon>
            <Visibility sx={{ color: "#0ea5e9" }} />
          </ListItemIcon>
          View Details
        </MenuItem>
        <MenuItem onClick={() => handleEdit(selectedProject)}>
          <ListItemIcon>
            <Edit sx={{ color: "#0ea5e9" }} />
          </ListItemIcon>
          Edit
        </MenuItem>
        <MenuItem onClick={() => handleDelete(selectedProject)}>
          <ListItemIcon>
            <Delete sx={{ color: "#ef4444" }} />
          </ListItemIcon>
          <Typography color="error">Delete</Typography>
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default ProjectsList;
