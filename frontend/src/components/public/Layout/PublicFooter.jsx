// src/components/public/Layout/PublicFooter.jsx
import React from 'react';
import { Box, Container, Typography, Grid, Link } from '@mui/material';

const PublicFooter = () => {
  return (
    <Box sx={{ backgroundColor: '#f5f5f5', py: 6, mt: 8 }}>
      <Container maxWidth="lg">
        <Grid container spacing={4}>
          <Grid item xs={12} sm={4}>
            <Typography variant="h6" gutterBottom sx={{ color: '#0ea5e9', fontWeight: 'bold' }}>
              SolarTechPro
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Leading solar energy solutions for residential and commercial properties. 
              Harness the power of the sun with our expert installations.
            </Typography>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography variant="h6" gutterBottom>
              Quick Links
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <Link href="/" color="text.secondary" sx={{ mb: 1 }}>Home</Link>
              <Link href="/about" color="text.secondary" sx={{ mb: 1 }}>About Us</Link>
              <Link href="/services" color="text.secondary" sx={{ mb: 1 }}>Services</Link>
              <Link href="/contact" color="text.secondary" sx={{ mb: 1 }}>Contact</Link>
            </Box>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography variant="h6" gutterBottom>
              Contact Info
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              📞 (555) 123-SOLAR
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              📧 info@solartechpro.com
            </Typography>
            <Typography variant="body2" color="text.secondary">
              🏢 123 Green Energy Ave, Solar City
            </Typography>
          </Grid>
        </Grid>
        <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 4 }}>
          © {new Date().getFullYear()} SolarTechPro. All rights reserved.
        </Typography>
      </Container>
    </Box>
  );
};

export default PublicFooter;