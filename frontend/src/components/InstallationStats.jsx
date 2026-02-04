import React, { useState, useEffect } from 'react';
import { Card, CardContent, Typography, Box, CircularProgress } from '@mui/material';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const InstallationStats = ({ dashboardData }) => {
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch installation stats
  useEffect(() => {
    const fetchInstallationStats = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:5000/api/dashboard/installation-stats', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const data = await response.json();
          console.log('📊 Chart data received:', data);
          
          // Convert API data to chart format
          const chartData = [
            { name: 'Operating', value: data.operating, color: '#10b981' },
            { name: 'In Progress', value: data.inProgress, color: '#3b82f6' },
            { name: 'Completed', value: data.completed, color: '#8b5cf6' },
            { name: 'Canceled', value: data.canceled, color: '#ef4444' },
          ].filter(item => item.value > 0); // Only show non-zero values

          setChartData(chartData);
        }
      } catch (error) {
        console.error('Error fetching chart data:', error);
        // Fallback to empty data
        setChartData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchInstallationStats();
  }, []);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <Box sx={{ 
          background: 'rgba(255, 255, 255, 0.9)',
          padding: 1,
          borderRadius: 1,
          border: '1px solid #ccc'
        }}>
          <Typography variant="body2" color="text.primary">
            {`${payload[0].name}: ${payload[0].value}%`}
          </Typography>
        </Box>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <Card sx={{ 
        background: 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        borderRadius: 2,
        color: 'white',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <CardContent>
          <CircularProgress sx={{ color: '#0ea5e9' }} />
          <Typography variant="body2" sx={{ mt: 1, color: 'rgba(255, 255, 255, 0.7)' }}>
            Loading chart...
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card sx={{ 
      background: 'rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(20px)',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      borderRadius: 2,
      color: 'white',
      height: '100%'
    }}>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ 
          color: '#0ea5e9',
          mb: 3,
          fontWeight: 'bold'
        }}>
          Installation Statistics
        </Typography>
        
        {chartData && chartData.length > 0 ? (
          <>
            <Box sx={{ height: 250 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </Box>
            
            <Box sx={{ mt: 2 }}>
              {chartData.map((item, index) => (
                <Box key={index} sx={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  mb: 1,
                  justifyContent: 'space-between'
                }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Box sx={{ 
                      width: 12, 
                      height: 12, 
                      backgroundColor: item.color,
                      borderRadius: '50%',
                      mr: 1
                    }} />
                    <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                      {item.name}
                    </Typography>
                  </Box>
                  <Typography variant="body2" sx={{ 
                    color: 'white',
                    fontWeight: 'bold'
                  }}>
                    {item.value}%
                  </Typography>
                </Box>
              ))}
            </Box>
          </>
        ) : (
          <Box sx={{ 
            height: 250, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            flexDirection: 'column'
          }}>
            <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
              No project data available
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.5)', mt: 1 }}>
              Create some projects to see statistics
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default InstallationStats;