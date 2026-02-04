import React from "react";
import { Grid, Typography, Box, Card, CardContent } from "@mui/material";
import { motion } from "framer-motion";
import {
  People,
  Construction,
  Engineering,
  Support,
} from "@mui/icons-material";

const StatCard = ({ icon: Icon, title, value, subtitle, color }) => (
  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
    <Card
      sx={{
        background: "rgba(255, 255, 255, 0.1)",
        backdropFilter: "blur(20px)",
        border: "1px solid rgba(255, 255, 255, 0.2)",
        borderRadius: 2,
        color: "white",
        height: "100%",
        position: "relative",
        overflow: "hidden",
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "2px",
          background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
        },
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
          <Icon
            sx={{
              fontSize: 28,
              color: color,
              mr: 1.5,
            }}
          />
          <Typography
            variant="h6"
            sx={{
              fontSize: "1rem",
              fontWeight: "600",
            }}
          >
            {title}
          </Typography>
        </Box>
        <Typography
          variant="h4"
          sx={{
            fontSize: "2rem",
            fontWeight: "bold",
            mb: 0.5,
            color: color,
          }}
        >
          {value || 0}
        </Typography>
        {subtitle && (
          <Typography
            variant="body2"
            sx={{
              color: "rgba(255, 255, 255, 0.7)",
              fontSize: "0.85rem",
            }}
          >
            {subtitle}
          </Typography>
        )}
      </CardContent>
    </Card>
  </motion.div>
);

const DashboardOverview = ({ dashboardData }) => {
  return (
    <Box>
      {/* <Typography
        variant="h4"
        gutterBottom
        sx={{
          color: "white",
          mb: 3,
          fontWeight: "bold",
          background: "linear-gradient(90deg, #0ea5e9, #3b82f6)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
      >
        Dashboard Overview
      </Typography>

      <Typography
        variant="body1"
        sx={{
          color: "rgba(255, 255, 255, 0.8)",
          mb: 4,
          fontSize: "1.1rem",
        }}
      >
        Manage your solar energy business operations
      </Typography> */}

      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={People}
            title="Total Users"
            value={dashboardData?.totalUsers}
            subtitle="customers"
            color="#0ea5e9"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={Construction}
            title="Active Services"
            value={dashboardData?.totalProjects} // Show total projects
            subtitle={`${dashboardData?.activeProjects || 0} active`} // Show active count
            color="#10b981"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={Engineering}
            title="Active Technicians"
            value={dashboardData?.totalTechnicians}
            subtitle="total technicians"
            color="#f59e0b"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={Support}
            title="Support Tickets"
            value={dashboardData?.totalTickets}
            subtitle={`${dashboardData?.openTickets || 0} open`}
            color="#ef4444"
          />
        </Grid>
      </Grid>
    </Box>
  );
};

export default DashboardOverview;
