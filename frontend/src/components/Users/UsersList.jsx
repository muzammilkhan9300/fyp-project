// components/Users/UsersList.jsx
import React, { useState, useEffect } from "react";
import UserForm from "./UserForm";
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
  Menu,
  ListItemIcon,
  ListItemText,
} from "@mui/material";
import {
  Add,
  FilterList,
  Refresh,
  ViewModule,
  ViewList,
  MoreVert,
  Visibility,
  Edit,
  Delete,
  Person,
  Engineering,
  Business,
  Group,
} from "@mui/icons-material";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import UserCard from "./UserCard";

const UsersList = () => {
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    role: "",
    status: "",
    search: "",
  });
  const [viewMode, setViewMode] = useState("grid");
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const navigate = useNavigate();

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:5000/api/users", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error("Failed to fetch users");

      const data = await response.json();
      setUsers(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };




  // In UsersList.jsx - Add this debug useEffect
useEffect(() => {
  const debugAuth = () => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    console.log('🔍 DEBUG - UsersList Auth Info:');
    console.log('Token exists:', !!token);
    console.log('User data exists:', !!userData);
    
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        console.log('🔍 Token payload:', payload);
        console.log('🔍 User role from token:', payload.role);
      } catch (err) {
        console.error('❌ Error decoding token:', err);
      }
    }
    
    if (userData) {
      try {
        const user = JSON.parse(userData);
        console.log('🔍 Stored user data:', user);
        console.log('🔍 User role from storage:', user.role);
      } catch (err) {
        console.error('❌ Error parsing user data:', err);
      }
    }
  };
  
  debugAuth();
}, []);








  useEffect(() => {
    fetchUsers();
  }, []);

  // Filter users based on filters
  const filteredUsers = users.filter((user) => {
    const matchesRole = !filters.role || user.role === filters.role;
    const matchesStatus = !filters.status || user.status === filters.status;
    const matchesSearch =
      !filters.search ||
      user.name.toLowerCase().includes(filters.search.toLowerCase()) ||
      user.email.toLowerCase().includes(filters.search.toLowerCase()) ||
      user.department?.toLowerCase().includes(filters.search.toLowerCase());

    return matchesRole && matchesStatus && matchesSearch;
  });

  const roleCounts = users.reduce((acc, user) => {
    acc[user.role] = (acc[user.role] || 0) + 1;
    return acc;
  }, {});

  const statusCounts = users.reduce((acc, user) => {
    acc[user.status] = (acc[user.status] || 0) + 1;
    return acc;
  }, {});

  // Menu handlers
  const handleMenuOpen = (event, user) => {
    setAnchorEl(event.currentTarget);
    setSelectedUser(user);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedUser(null);
  };

  const handleViewDetails = (user) => {
    navigate(`/admin/users/${user._id}`);
    handleMenuClose();
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setShowForm(true);
    handleMenuClose();
  };

  // Add form close handler
  const handleFormClose = () => {
    setShowForm(false);
    setEditingUser(null);
    fetchUsers(); // Refresh the user list
  };

  const handleDelete = async (user) => {
    if (window.confirm(`Are you sure you want to delete ${user.name}?`)) {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch(
          `http://localhost:5000/api/users/${user._id}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) throw new Error("Failed to delete user");
        fetchUsers(); // Refresh the list
      } catch (err) {
        setError(err.message);
      }
    }
    handleMenuClose();
  };

  const getRoleIcon = (role) => {
    const icons = {
      admin: <Person sx={{ color: getRoleColor(role) }} />,
      sales: <Business sx={{ color: getRoleColor(role) }} />,
      technician: <Engineering sx={{ color: getRoleColor(role) }} />,
      customer: <Group sx={{ color: getRoleColor(role) }} />,
    };
    return icons[role] || <Person sx={{ color: getRoleColor(role) }} />;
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
            User Management
          </Typography>
          <Typography
            variant="body1"
            sx={{ color: "rgba(255, 255, 255, 0.7)" }}
          >
            Manage your team members ({filteredUsers.length} users)
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => {
            setEditingUser(null);
            setShowForm(true);
          }}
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
          Add User
        </Button>
      </Box>

      {/* Stats Overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box
          sx={{
            display: "flex",
            gap: 3,
            mb: 3,
            flexWrap: "wrap",
            background: "rgba(255, 255, 255, 0.05)",
            borderRadius: 2,
            p: 2,
          }}
        >
          {Object.entries(roleCounts).map(([role, count]) => (
            <Box
              key={role}
              sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
            >
              {getRoleIcon(role)}
              <Box>
                <Typography
                  variant="body2"
                  sx={{ color: "rgba(255, 255, 255, 0.7)" }}
                >
                  {role.charAt(0).toUpperCase() + role.slice(1)}
                </Typography>
                <Typography
                  variant="h6"
                  sx={{ color: "white", fontWeight: "bold" }}
                >
                  {count}
                </Typography>
              </Box>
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
            placeholder="Search users..."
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
            label="Role"
            value={filters.role}
            onChange={(e) => setFilters({ ...filters, role: e.target.value })}
            sx={{
              minWidth: 150,
              "& .MuiOutlinedInput-root": {
                color: "white",
                "& fieldset": { borderColor: "rgba(255, 255, 255, 0.3)" },
              },
              "& .MuiInputLabel-root": { color: "rgba(255, 255, 255, 0.7)" },
            }}
          >
            <MenuItem value="">All Roles</MenuItem>
            <MenuItem value="admin">Admin</MenuItem>
            <MenuItem value="sales">Sales</MenuItem>
            <MenuItem value="technician">Technician</MenuItem>
            <MenuItem value="customer">Customer</MenuItem>
          </TextField>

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
            <MenuItem value="active">Active</MenuItem>
            <MenuItem value="inactive">Inactive</MenuItem>
            <MenuItem value="suspended">Suspended</MenuItem>
          </TextField>

          <Box sx={{ flex: 1 }} />

          <Tooltip title="Refresh">
            <IconButton onClick={fetchUsers} sx={{ color: "#0ea5e9" }}>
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

      {/* Users Grid */}
      <AnimatePresence>
        {filteredUsers.length === 0 ? (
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
                No users found
              </Typography>
              <Typography
                variant="body2"
                sx={{ color: "rgba(255, 255, 255, 0.5)" }}
              >
                {users.length === 0
                  ? "Add your first user to get started!"
                  : "Try adjusting your filters"}
              </Typography>
            </Box>
          </motion.div>
        ) : (
          <Grid container spacing={3}>
            {filteredUsers.map((user, index) => (
              <Grid
                item
                xs={12}
                md={viewMode === "grid" ? 6 : 12}
                lg={viewMode === "grid" ? 4 : 12}
                key={user._id}
              >
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                >
                  <UserCard
                    user={user}
                    onEdit={handleEdit}
                    onMenuOpen={handleMenuOpen}
                  />
                </motion.div>
              </Grid>
            ))}
          </Grid>
        )}
      </AnimatePresence>

      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: {
            background: "rgba(15, 23, 42, 0.95)",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(255, 255, 255, 0.2)",
            borderRadius: 2,
          },
        }}
      >
        <MenuItem onClick={() => handleViewDetails(selectedUser)}>
          <ListItemIcon>
            <Visibility sx={{ color: "#0ea5e9" }} />
          </ListItemIcon>
          <ListItemText>View Details</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handleEdit(selectedUser)}>
          <ListItemIcon>
            <Edit sx={{ color: "#0ea5e9" }} />
          </ListItemIcon>
          <ListItemText>Edit</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handleDelete(selectedUser)}>
          <ListItemIcon>
            <Delete sx={{ color: "#ef4444" }} />
          </ListItemIcon>
          <ListItemText>
            <Typography color="error">Delete</Typography>
          </ListItemText>
        </MenuItem>
      </Menu>

      <AnimatePresence>
        {showForm && (
          <UserForm
            user={editingUser}
            open={showForm}
            onClose={handleFormClose}
          />
        )}
      </AnimatePresence>
    </Box>
  );
};

// Helper function for role colors
const getRoleColor = (role) => {
  const colors = {
    admin: "#EF4444",
    sales: "#3B82F6",
    technician: "#10B981",
    customer: "#8B5CF6",
  };
  return colors[role] || "#6B7280";
};

export default UsersList;
