import React, { useState, useEffect } from 'react';
import { Card, CardContent, Typography, Box, Avatar, Grid } from '@mui/material';
import {
  SolarPower,
  Warning,
  Assignment,
  Schedule
} from '@mui/icons-material';

const ActivityItem = ({ icon: Icon, title, time, location, description, color }) => (
  <Box sx={{ 
    display: 'flex',
    alignItems: 'flex-start',
    mb: 2.5,
    p: 2,
    background: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 2,
    border: `1px solid ${color}20`,
    '&:last-child': { mb: 0 }
  }}>
    <Avatar sx={{ 
      bgcolor: `${color}20`,
      color: color,
      mr: 2,
      width: 40,
      height: 40
    }}>
      <Icon />
    </Avatar>
    <Box sx={{ flex: 1 }}>
      <Typography variant="subtitle1" sx={{ 
        color: 'white',
        fontWeight: '600',
        mb: 0.5
      }}>
        {title}
      </Typography>
      <Typography variant="body2" sx={{ 
        color: 'rgba(255, 255, 255, 0.7)',
        mb: 1,
        lineHeight: 1.4
      }}>
        {description}
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap' }}>
        <Typography variant="caption" sx={{ 
          color: 'rgba(255, 255, 255, 0.6)',
          display: 'flex',
          alignItems: 'center',
          mr: 2
        }}>
          <Schedule sx={{ fontSize: 14, mr: 0.5 }} />
          {time}
        </Typography>
        <Typography variant="caption" sx={{ 
          color: 'rgba(255, 255, 255, 0.6)'
        }}>
          📍 {location}
        </Typography>
      </Box>
    </Box>
  </Box>
);

const RecentActivity = ({ dashboardData }) => {
  const [recentData, setRecentData] = useState({ projects: [], tickets: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecentActivities = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:5000/api/dashboard/recent-activities', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          setRecentData(data);
        }
      } catch (error) {
        console.error('Error fetching recent activities:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecentActivities();
  }, []);

  // Format recent projects as activities
  const projectActivities = recentData.recentInstallations?.map(project => ({
    icon: SolarPower,
    title: project.name,
    description: `${project.systemSize || 'N/A'}kW - ${project.status}`,
    time: new Date(project.createdAt).toLocaleDateString(),
    location: project.location?.city || 'Unknown',
    color: project.status === 'Completed' ? '#10b981' : 
           project.status === 'In Progress' ? '#3b82f6' : '#f59e0b'
  })) || [];

  // Format recent tickets as activities
  const ticketActivities = recentData.recentComplaints?.map(ticket => ({
    icon: Warning,
    title: ticket.title,
    description: ticket.description,
    time: new Date(ticket.createdAt).toLocaleDateString(),
    location: 'Support',
    color: ticket.priority === 'high' ? '#ef4444' : 
           ticket.priority === 'medium' ? '#f59e0b' : '#10b981'
  })) || [];

  return (
    <Card sx={{ 
      background: 'rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(20px)',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      borderRadius: 2,
      color: 'white'
    }}>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ 
          color: '#0ea5e9',
          mb: 3,
          fontWeight: 'bold'
        }}>
          Recent Activity
        </Typography>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" sx={{ 
              color: 'white',
              mb: 2,
              fontWeight: '600',
              fontSize: '1rem'
            }}>
              📊 Recent Projects
            </Typography>
            {loading ? (
              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                Loading projects...
              </Typography>
            ) : projectActivities.length > 0 ? (
              projectActivities.slice(0, 3).map((activity, index) => (
                <ActivityItem key={index} {...activity} />
              ))
            ) : (
              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                No recent projects
              </Typography>
            )}
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" sx={{ 
              color: 'white', 
              mb: 2,
              fontWeight: '600',
              fontSize: '1rem'
            }}>
              ⚡ Recent Tickets
            </Typography>
            {loading ? (
              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                Loading tickets...
              </Typography>
            ) : ticketActivities.length > 0 ? (
              ticketActivities.slice(0, 3).map((activity, index) => (
                <ActivityItem key={index} {...activity} />
              ))
            ) : (
              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                No recent tickets
              </Typography>
            )}
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

export default RecentActivity;