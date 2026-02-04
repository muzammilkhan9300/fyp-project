// src/components/public/Hero/HeroSection.jsx
import React from 'react';
import { Box, Container, Typography, Button, Grid } from '@mui/material';
import { Link } from 'react-router-dom';

const HeroSection = () => {
  return (
    <Box
      sx={{
        background: 'linear-gradient(135deg, #0ea5e9 0%, #38bdf8 50%, #22d3ee 100%)',
        color: 'white',
        py: 12,
        textAlign: 'center',
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={4} alignItems="center">
          <Grid item xs={12} md={6}>
            <Typography variant="h2" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
              Power Your Future with Solar Energy
            </Typography>
            <Typography variant="h6" sx={{ mb: 4, opacity: 0.9 }}>
              Professional solar installation services for homes and businesses. 
              Save money while saving the planet.
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: { xs: 'center', md: 'flex-start' } }}>
              <Button 
                variant="contained" 
                size="large" 
                component={Link}
                to="/contact"
                sx={{ 
                  backgroundColor: 'white', 
                  color: '#0ea5e9',
                  '&:hover': {
                    backgroundColor: '#f8f9fa'
                  }
                }}
              >
                Get Free Quote
              </Button>
              <Button 
                variant="outlined" 
                size="large" 
                component={Link}
                to="/services"
                sx={{ 
                  borderColor: 'white', 
                  color: 'white',
                  '&:hover': {
                    backgroundColor: 'rgba(255,255,255,0.1)'
                  }
                }}
              >
                Our Services
              </Button>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box
              component="img"
              src="/api/placeholder/500/400"
              alt="Solar Panels"
              sx={{
                width: '100%',
                maxWidth: 500,
                borderRadius: 2,
                boxShadow: 3,
              }}
            />
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default HeroSection;