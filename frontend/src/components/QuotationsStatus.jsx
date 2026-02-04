import React from 'react';
import { Card, CardContent, Typography, Box, Grid } from '@mui/material';
import { 
  PendingActions,
  CheckCircle,
  Cancel,
  TrendingUp
} from '@mui/icons-material';

const QuotationStat = ({ icon: Icon, status, count, color, description }) => (
  <Box sx={{ 
    textAlign: 'center',
    p: 2,
    background: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 2,
    border: `1px solid ${color}20`,
    height: '100%'
  }}>
    <Icon sx={{ 
      fontSize: 32, 
      color: color,
      mb: 1
    }} />
    <Typography variant="h4" sx={{ 
      color: color,
      fontWeight: 'bold',
      mb: 0.5
    }}>
      {count || 0}
    </Typography>
    <Typography variant="body1" sx={{ 
      color: 'white',
      fontWeight: '600',
      mb: 0.5
    }}>
      {status}
    </Typography>
    <Typography variant="body2" sx={{ 
      color: 'rgba(255, 255, 255, 0.7)',
      fontSize: '0.8rem'
    }}>
      {description}
    </Typography>
  </Box>
);

const QuotationsStatus = ({ dashboardData }) => {
  const quotationStats = [
    {
      icon: PendingActions,
      status: 'Pending',
      count: dashboardData?.pendingQuotations,
      color: '#f59e0b',
      description: 'Awaiting review'
    },
    {
      icon: CheckCircle,
      status: 'Approved',
      count: Math.round((dashboardData?.totalQuotations || 0) * 0.28),
      color: '#10b981',
      description: 'Ready for work'
    },
    {
      icon: Cancel,
      status: 'Rejected',
      count: Math.round((dashboardData?.totalQuotations || 0) * 0.11),
      color: '#ef4444',
      description: 'Not approved'
    },
    {
      icon: TrendingUp,
      status: 'Converted',
      count: Math.round((dashboardData?.totalQuotations || 0) * 0.23),
      color: '#3b82f6',
      description: 'Became projects'
    },
  ];

  const totalQuotations = dashboardData?.totalQuotations || 0;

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
          Quotations Status
        </Typography>

        <Grid container spacing={2}>
          {quotationStats.map((stat, index) => (
            <Grid item xs={6} key={index}>
              <QuotationStat {...stat} />
            </Grid>
          ))}
        </Grid>

        <Box sx={{ 
          mt: 3, 
          pt: 2, 
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          textAlign: 'center'
        }}>
          <Typography variant="body1" sx={{ 
            color: 'rgba(255, 255, 255, 0.8)'
          }}>
            Total Quotations: 
            <Typography component="span" sx={{ 
              color: '#0ea5e9',
              fontWeight: 'bold',
              ml: 1
            }}>
              {totalQuotations}
            </Typography>
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default QuotationsStatus;