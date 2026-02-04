import React from 'react';
import { Box, Container, Grid, Typography, Link } from '@mui/material';
import {
  Phone as PhoneIcon,
  Email as EmailIcon,
  LocationOn as LocationIcon
} from '@mui/icons-material';

const Footer = () => {
  return (
    <Box
      component="footer"
      sx={{
        background: 'linear-gradient(180deg, #0f172a 0%, #1a2536 100%)',
        borderTop: '1px solid rgba(14, 165, 233, 0.2)',
        py: 4,
        mt: 'auto'
      }}
    >
      <Container maxWidth="xl">
        <Grid container spacing={4}>
          {/* Company Info */}
          <Grid item xs={12} md={4}>
            <Typography 
              variant="h6" 
              sx={{ 
                color: 'white', 
                mb: 2,
                fontWeight: 'bold',
                background: 'linear-gradient(45deg, #0ea5e9, #22d3ee)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}
            >
              ElectroCare
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)', mb: 2 }}>
              Leading provider of solar energy solutions with professional installation and 24/7 support.
            </Typography>
          </Grid>

          {/* Services */}
          <Grid item xs={12} sm={6} md={2}>
            <Typography variant="subtitle1" sx={{ color: 'white', mb: 2, fontWeight: '600' }}>
              Services
            </Typography>
            {['Solar Installation', 'Maintenance & Repair', 'Consultation', 'Energy Audit'].map((service) => (
              <Typography key={service} variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)', mb: 1 }}>
                {service}
              </Typography>
            ))}
          </Grid>

          {/* Support */}
          <Grid item xs={12} sm={6} md={2}>
            <Typography variant="subtitle1" sx={{ color: 'white', mb: 2, fontWeight: '600' }}>
              Support
            </Typography>
            {['Customer Portal', 'Technician Login', 'Solar Calculator', 'Help Center'].map((item) => (
              <Typography key={item} variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)', mb: 1 }}>
                {item}
              </Typography>
            ))}
          </Grid>

          {/* Contact */}
          <Grid item xs={12} md={4}>
            <Typography variant="subtitle1" sx={{ color: 'white', mb: 2, fontWeight: '600' }}>
              Contact
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <PhoneIcon sx={{ color: '#0ea5e9', fontSize: 20 }} />
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                  1800-123-SOLAR
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <EmailIcon sx={{ color: '#0ea5e9', fontSize: 20 }} />
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                  info@electrocare.com
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <LocationIcon sx={{ color: '#0ea5e9', fontSize: 20 }} />
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                  Mardan, Pakistan
                </Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>

        {/* Copyright */}
        <Box sx={{ mt: 4, pt: 3, borderTop: '1px solid rgba(255, 255, 255, 0.1)', textAlign: 'center' }}>
          <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
            © 2024 ElectroCare. All rights reserved. | 
            <Link href="#" sx={{ color: 'rgba(255, 255, 255, 0.5)', ml: 1, textDecoration: 'none', '&:hover': { color: '#0ea5e9' } }}>
              Privacy Policy
            </Link> | 
            <Link href="#" sx={{ color: 'rgba(255, 255, 255, 0.5)', ml: 1, textDecoration: 'none', '&:hover': { color: '#0ea5e9' } }}>
              Terms of Service
            </Link>
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;