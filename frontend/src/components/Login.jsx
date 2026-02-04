import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  TextField, 
  Button, 
  Box, 
  Typography, 
  Paper,
  IconButton,
  InputAdornment
} from '@mui/material';
import { 
  SolarPower,
  Visibility,
  VisibilityOff,
  Person,
  Lock
} from '@mui/icons-material';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  
  const [credentials, setCredentials] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (field, value) => {
    setCredentials(prev => ({
      ...prev,
      [field]: value
    }));
    // Clear error when user starts typing
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!credentials.email || !credentials.password) {
      setError('Please fill in all fields');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(credentials.email)) {
      setError('Please enter a valid email address');
      return;
    }

    try {
      setError('');
      setLoading(true);
      
      await login(credentials.email, credentials.password);
      navigate('/dashboard');
      
    } catch (error) {
      console.error('Login error:', error);
      setError(
        error.message || 'Failed to sign in. Please check your credentials and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0c4a6e 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 2,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Animated background elements */}
      <motion.div
        style={{
          position: 'absolute',
          top: '20%',
          left: '10%',
          width: '100px',
          height: '100px',
          background: 'radial-gradient(circle, rgba(14, 165, 233, 0.3) 0%, transparent 70%)',
          borderRadius: '50%',
        }}
        animate={{
          scale: [1, 1.5, 1],
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      
      <motion.div
        style={{
          position: 'absolute',
          bottom: '30%',
          right: '15%',
          width: '150px',
          height: '150px',
          background: 'radial-gradient(circle, rgba(34, 211, 238, 0.2) 0%, transparent 70%)',
          borderRadius: '50%',
        }}
        animate={{
          scale: [1.5, 1, 1.5],
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 1
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <Paper
          elevation={24}
          sx={{
            padding: 4,
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: 4,
            maxWidth: 400,
            width: '100%',
            position: 'relative',
            overflow: 'hidden',
          }}
          className="glow-effect"
        >
          {/* Shimmer effect overlay */}
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: '-100%',
              width: '50%',
              height: '100%',
              background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent)',
              animation: 'shimmer 2s infinite',
              '@keyframes shimmer': {
                '0%': { left: '-100%' },
                '100%': { left: '100%' },
              }
            }}
          />

          <Box textAlign="center" mb={3}>
            <motion.div
              animate={{ 
                rotate: [0, 10, -10, 0],
                scale: [1, 1.1, 1]
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <SolarPower sx={{ 
                fontSize: 60, 
                color: '#0ea5e9',
                filter: 'drop-shadow(0 0 10px rgba(14, 165, 233, 0.5))'
              }} />
            </motion.div>
            <Typography variant="h4" component="h1" gutterBottom sx={{ 
              color: 'white', 
              fontWeight: 'bold',
              mt: 2,
              background: 'linear-gradient(45deg, #0ea5e9, #22d3ee)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              textShadow: '0 0 20px rgba(14, 165, 233, 0.3)'
            }}>
              SolarTechPro
            </Typography>
            <Typography variant="body2" sx={{ 
              color: 'rgba(255, 255, 255, 0.7)',
              textShadow: '0 0 5px rgba(14, 165, 233, 0.2)'
            }}>
              Admin Dashboard
            </Typography>
          </Box>

          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                color: '#ef4444',
                textAlign: 'center',
                marginBottom: '16px',
                padding: '8px',
                background: 'rgba(239, 68, 68, 0.1)',
                borderRadius: '8px',
                border: '1px solid rgba(239, 68, 68, 0.2)'
              }}
            >
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit}>
            <motion.div
              initial={{ x: -30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={credentials.email}
                onChange={(e) => handleChange('email', e.target.value)}
                margin="normal"
                variant="outlined"
                disabled={loading}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Person sx={{ color: '#0ea5e9' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    color: 'white',
                    '& fieldset': { 
                      borderColor: 'rgba(255, 255, 255, 0.3)',
                      transition: 'all 0.3s ease',
                    },
                    '&:hover fieldset': { 
                      borderColor: '#0ea5e9',
                      boxShadow: '0 0 10px rgba(14, 165, 233, 0.3)'
                    },
                    '&.Mui-focused fieldset': { 
                      borderColor: '#0ea5e9',
                      boxShadow: '0 0 15px rgba(14, 165, 233, 0.5)'
                    },
                    '&.Mui-disabled': {
                      opacity: 0.7,
                    }
                  },
                  '& .MuiInputLabel-root': { 
                    color: 'rgba(255, 255, 255, 0.7)',
                    '&.Mui-focused': {
                      color: '#0ea5e9',
                    }
                  },
                }}
              />
            </motion.div>

            <motion.div
              initial={{ x: -30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <TextField
                fullWidth
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={credentials.password}
                onChange={(e) => handleChange('password', e.target.value)}
                margin="normal"
                variant="outlined"
                disabled={loading}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock sx={{ color: '#0ea5e9' }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                        sx={{ color: '#0ea5e9' }}
                        disabled={loading}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    color: 'white',
                    '& fieldset': { 
                      borderColor: 'rgba(255, 255, 255, 0.3)',
                      transition: 'all 0.3s ease',
                    },
                    '&:hover fieldset': { 
                      borderColor: '#0ea5e9',
                      boxShadow: '0 0 10px rgba(14, 165, 233, 0.3)'
                    },
                    '&.Mui-focused fieldset': { 
                      borderColor: '#0ea5e9',
                      boxShadow: '0 0 15px rgba(14, 165, 233, 0.5)'
                    },
                    '&.Mui-disabled': {
                      opacity: 0.7,
                    }
                  },
                  '& .MuiInputLabel-root': { 
                    color: 'rgba(255, 255, 255, 0.7)',
                    '&.Mui-focused': {
                      color: '#0ea5e9',
                    }
                  },
                }}
              />
            </motion.div>

            <motion.div 
              whileHover={{ scale: loading ? 1 : 1.02 }} 
              whileTap={{ scale: loading ? 1 : 0.98 }}
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              <Button
                fullWidth
                type="submit"
                variant="contained"
                size="large"
                disabled={loading}
                sx={{
                  mt: 3,
                  mb: 2,
                  background: loading 
                    ? 'rgba(14, 165, 233, 0.5)' 
                    : 'linear-gradient(45deg, #0ea5e9, #22d3ee)',
                  fontSize: '1.1rem',
                  fontWeight: 'bold',
                  padding: '12px 24px',
                  borderRadius: '12px',
                  textTransform: 'none',
                  boxShadow: loading 
                    ? 'none' 
                    : '0 4px 15px rgba(14, 165, 233, 0.3)',
                  '&:hover': {
                    background: loading 
                      ? 'rgba(14, 165, 233, 0.5)' 
                      : 'linear-gradient(45deg, #0284c7, #0ea5e9)',
                    boxShadow: loading 
                      ? 'none' 
                      : '0 6px 20px rgba(14, 165, 233, 0.4)',
                    transform: loading ? 'none' : 'translateY(-2px)'
                  },
                }}
              >
                {loading ? 'Signing In...' : 'Sign In'}
              </Button>
            </motion.div>
          </form>

          {/* Demo credentials hint */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <Typography 
              variant="body2" 
              sx={{ 
                color: 'rgba(255, 255, 255, 0.6)',
                textAlign: 'center',
                mt: 2,
                fontStyle: 'italic'
              }}
            >
              Demo: admin@solartech.com / password123
            </Typography>
          </motion.div>
        </Paper>
      </motion.div>
    </Box>
  );
};

export default Login;