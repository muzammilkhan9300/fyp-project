// components/Projects/ProjectCard.jsx
import { useNavigate } from "react-router-dom";
import { MoreVert } from "@mui/icons-material";
import React from "react";
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  LinearProgress,
  IconButton,
} from "@mui/material";
import {
  Edit,
  CalendarToday,
  AttachMoney,
  LocationOn,
} from "@mui/icons-material";
import { motion } from "framer-motion";

const ProjectCard = ({ project, onEdit, onMenuOpen }) => {
  const navigate = useNavigate();

  const handleCardClick = () => {
    navigate(`/admin/projects/${project._id}`);
  };

  const handleMenuClick = (e) => {
    e.stopPropagation(); // Prevent card click when menu is clicked
    onMenuOpen(e, project);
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

  const getPriorityColor = (priority) => {
    const colors = {
      Low: "#10B981",
      Medium: "#F59E0B",
      High: "#EF4444",
      Urgent: "#DC2626",
    };
    return colors[priority] || "#6B7280";
  };

  const formatDate = (date) => {
    return date ? new Date(date).toLocaleDateString() : "Not set";
  };

  const formatCurrency = (amount) => {
    return amount ? `$${amount.toLocaleString()}` : "Not set";
  };

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
      onClick={handleCardClick}
      style={{ cursor: "pointer" }}
    >
      <Card
        sx={{
          background: "rgba(255, 255, 255, 0.1)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(255, 255, 255, 0.2)",
          borderRadius: 2,
          height: "100%",
          transition: "all 0.3s ease",
          "&:hover": {
            borderColor: getStatusColor(project.status),
            boxShadow: `0 8px 32px ${getStatusColor(project.status)}20`,
          },
        }}
      >
        <CardContent sx={{ p: 2.5 }}>
          {/* Header */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h6" sx={{ color: 'white', fontWeight: 'bold', mb: 0.5 }}>
                {project.name}
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                {project.description}
              </Typography>
            </Box>
            <IconButton 
              size="small" 
              sx={{ color: '#0ea5e9' }}
              onClick={handleMenuClick}
            >
              <MoreVert />
            </IconButton>
          </Box>

          {/* Status and Priority */}
          <Box sx={{ display: "flex", gap: 1, mb: 2, flexWrap: "wrap" }}>
            <Chip
              label={project.status}
              size="small"
              sx={{
                backgroundColor: `${getStatusColor(project.status)}20`,
                color: getStatusColor(project.status),
                fontWeight: "bold",
                border: `1px solid ${getStatusColor(project.status)}40`,
              }}
            />
            <Chip
              label={project.priority}
              size="small"
              variant="outlined"
              sx={{
                color: getPriorityColor(project.priority),
                borderColor: getPriorityColor(project.priority),
                fontWeight: "bold",
              }}
            />
          </Box>

          {/* Progress Bar */}
          <Box sx={{ mb: 2 }}>
            <Box
              sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}
            >
              <Typography
                variant="body2"
                sx={{ color: "rgba(255, 255, 255, 0.7)" }}
              >
                Progress
              </Typography>
              <Typography
                variant="body2"
                sx={{ color: "rgba(255, 255, 255, 0.7)", fontWeight: "bold" }}
              >
                {project.progress}%
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={project.progress}
              sx={{
                height: 6,
                borderRadius: 3,
                backgroundColor: "rgba(255, 255, 255, 0.1)",
                "& .MuiLinearProgress-bar": {
                  backgroundColor: getStatusColor(project.status),
                  borderRadius: 3,
                },
              }}
            />
          </Box>

          {/* Project Details */}
          <Box sx={{ spaceY: 1 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
              <CalendarToday sx={{ fontSize: 16, color: "#0ea5e9" }} />
              <Typography
                variant="body2"
                sx={{ color: "rgba(255, 255, 255, 0.7)" }}
              >
                {formatDate(project.startDate)} - {formatDate(project.endDate)}
              </Typography>
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
              <AttachMoney sx={{ fontSize: 16, color: "#0ea5e9" }} />
              <Typography
                variant="body2"
                sx={{ color: "rgba(255, 255, 255, 0.7)" }}
              >
                Budget: {formatCurrency(project.budget)}
              </Typography>
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
              <LocationOn sx={{ fontSize: 16, color: "#0ea5e9" }} />
              <Typography
                variant="body2"
                sx={{ color: "rgba(255, 255, 255, 0.7)" }}
              >
                {project.location?.city || "Location not set"}
              </Typography>
            </Box>
          </Box>

          {/* Lead Info */}
          <Box
            sx={{
              mt: 2,
              pt: 2,
              borderTop: "1px solid rgba(255, 255, 255, 0.1)",
            }}
          >
            <Typography
              variant="body2"
              sx={{
                color: "rgba(255, 255, 255, 0.7)",
                fontStyle: "italic",
              }}
            >
              Lead: {project.lead?.name || "Unknown"}
            </Typography>
            {project.assignedTo && (
              <Typography
                variant="body2"
                sx={{
                  color: "rgba(255, 255, 255, 0.7)",
                  fontSize: "0.8rem",
                }}
              >
                Assigned to: {project.assignedTo.name}
              </Typography>
            )}
          </Box>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default ProjectCard;
