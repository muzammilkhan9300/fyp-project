// src/App.jsx
import React from "react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { motion, AnimatePresence } from "framer-motion";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// Import your components and context
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import LeadsList from "./components/Leads/LeadsList";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import ProjectsList from "./components/Projects/ProjectsList";
import ProjectDetails from "./components/Projects/ProjectDetails";
import UsersList from "./components/Users/UsersList";
import UserDetails from "./components/Users/UserDetails";
import UserForm from "./components/Users/UserForm";
import QuotesList from "./components/Quotes/QuotesList";
import InventoryList from "./components/Inventory/InventoryList";
import PaymentList from "./components/Payments/PaymentList";
import InvoiceList from "./components/Invoices/InvoiceList";
import CustomerPayments from "./components/Customer/CustomerPayments";
import CustomerProjectDetails from './components/Customer/ProjectDetails';

import CustomerLogin from "./components/Customer/CustomerLogin";
import CustomerRegister from "./components/Customer/CustomerRegister";
import CustomerDashboard from "./components/Customer/CustomerDashboard";
import ProtectedCustomerRoute from "./components/Customer/ProtectedCustomerRoute";
import QuoteDetails from "./components/Customer/QuoteDetails";
import EditProfile from "./components/Customer/EditProfile";

// Import Public Pages
import Home from "./pages/public/Home";
import About from "./pages/public/About";
import Services from "./pages/public/Services";
import SolarSolutions from "./pages/public/SolarSolutions";
import Products from "./pages/public/Products";
import Projects from "./pages/public/Projects";
import Contact from "./pages/public/Contact";
import Calculator from "./pages/public/Calculator";



// Create theme - SolarTechPro Dark Theme
const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#0ea5e9",
      light: "#38bdf8",
      dark: "#0284c7",
    },
    secondary: {
      main: "#22d3ee",
    },
    background: {
      default: "#0f172a",
      paper: "#1e293b",
    },
    success: {
      main: "#10b981",
      light: "#34d399",
      dark: "#059669",
    },
    warning: {
      main: "#f59e0b",
      light: "#fbbf24",
      dark: "#d97706",
    },
    error: {
      main: "#ef4444",
      light: "#f87171",
      dark: "#dc2626",
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
      fontSize: "2.5rem",
    },
    h2: {
      fontWeight: 600,
      fontSize: "2rem",
    },
    h3: {
      fontWeight: 600,
      fontSize: "1.75rem",
    },
    h4: {
      fontWeight: 600,
      fontSize: "1.5rem",
    },
    h5: {
      fontWeight: 600,
      fontSize: "1.25rem",
    },
    h6: {
      fontWeight: 600,
      fontSize: "1.1rem",
    },
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          background: "rgba(255, 255, 255, 0.05)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
          borderRadius: "12px",
          boxShadow: "0 8px 32px 0 rgba(0, 0, 0, 0.36)",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: "8px",
          textTransform: "none",
          fontWeight: 600,
          transition: "all 0.3s ease",
          "&:hover": {
            transform: "translateY(-2px)",
            boxShadow: "0 8px 25px 0 rgba(14, 165, 233, 0.3)",
          },
        },
        contained: {
          background: "linear-gradient(135deg, #0ea5e9 0%, #38bdf8 100%)",
          boxShadow: "0 4px 15px 0 rgba(14, 165, 233, 0.4)",
        },
      },
    },
  },
});

// Create a wrapper component that uses AuthContext
function AppContent() {
  const { currentUser, loading } = useAuth();

  // Show loading screen while checking authentication
  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          background:
            "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0c4a6e 100%)",
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          style={{ textAlign: "center" }}
        >
          <motion.div
            animate={{
              rotate: 360,
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            style={{
              color: "#0ea5e9",
              fontSize: "4rem",
              filter: "drop-shadow(0 0 20px rgba(14, 165, 233, 0.6))",
            }}
          >
            ⚡
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Typography
              variant="h4"
              sx={{
                color: "white",
                mt: 2,
                background: "linear-gradient(135deg, #0ea5e9, #22d3ee)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                fontWeight: "bold",
              }}
            >
              SolarTechPro
            </Typography>
            <Typography
              variant="body1"
              sx={{
                color: "rgba(255, 255, 255, 0.7)",
                mt: 1,
              }}
            >
              Powering Your Future
            </Typography>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      <Routes>
        {/* PUBLIC ROUTES */}
        <Route
          path="/"
          element={
            <motion.div
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Home />
            </motion.div>
          }
        />
        <Route
          path="/about"
          element={
            <motion.div
              key="about"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.5 }}
            >
              <About />
            </motion.div>
          }
        />
        <Route
          path="/services"
          element={
            <motion.div
              key="services"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.5 }}
            >
              <Services />
            </motion.div>
          }
        />
        <Route
          path="/solar-solutions"
          element={
            <motion.div
              key="solar-solutions"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.5 }}
            >
              <SolarSolutions />
            </motion.div>
          }
        />
        <Route
          path="/products"
          element={
            <motion.div
              key="products"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.5 }}
            >
              <Products />
            </motion.div>
          }
        />
        <Route
          path="/projects"
          element={
            <motion.div
              key="projects"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.5 }}
            >
              <Projects />
            </motion.div>
          }
        />
        <Route
          path="/contact"
          element={
            <motion.div
              key="contact"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.5 }}
            >
              <Contact />
            </motion.div>
          }
        />
        <Route
          path="/calculator"
          element={
            <motion.div
              key="calculator"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.5 }}
            >
              <Calculator />
            </motion.div>
          }
        />
        {/* ADMIN ROUTES */}
        <Route
          path="/login"
          element={
            currentUser ? (
              <Navigate to="/admin/dashboard" replace />
            ) : (
              <motion.div
                key="login"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -50 }}
                transition={{ duration: 0.7 }}
              >
                <Login />
              </motion.div>
            )
          }
        />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute>
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.1 }}
                transition={{ duration: 0.5 }}
              >
                <Dashboard />
              </motion.div>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/leads"
          element={
            <ProtectedRoute>
              <motion.div
                key="leads"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.5 }}
              >
                <LeadsList />
              </motion.div>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/projects"
          element={
            <ProtectedRoute>
              <motion.div
                key="projects"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.5 }}
              >
                <ProjectsList />
              </motion.div>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute>
              <motion.div
                key="users"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.5 }}
              >
                <UsersList />
              </motion.div>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users/:userId"
          element={
            <ProtectedRoute>
              <motion.div
                key="user-details"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.5 }}
              >
                <UserDetails />
              </motion.div>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/projects/:id"
          element={
            <ProtectedRoute>
              <motion.div
                key="project-details"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.5 }}
              >
                <ProjectDetails />
              </motion.div>
            </ProtectedRoute>
          }
        />
        // In your App.jsx - Add with other admin routes
        <Route
          path="/admin/quotes"
          element={
            <ProtectedRoute>
              <motion.div
                key="quotes"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.5 }}
              >
                <QuotesList />
              </motion.div>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/inventory"
          element={
            <ProtectedRoute>
              <motion.div
                key="inventory"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.5 }}
              >
                <InventoryList />
              </motion.div>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/payments"
          element={
            <ProtectedRoute>
              <motion.div
                key="payments"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.5 }}
              >
                <PaymentList />
              </motion.div>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/invoices"
          element={
            <ProtectedRoute>
              <motion.div
                key="invoices"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.5 }}
              >
                <InvoiceList />
              </motion.div>
            </ProtectedRoute>
          }
        />
        {/* Customer Routes */}
        <Route
          path="/customer/login"
          element={
            <motion.div
              key="customer-login"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.5 }}
            >
              <CustomerLogin />
            </motion.div>
          }
        />
        <Route
          path="/customer/register"
          element={
            <motion.div
              key="customer-register"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.5 }}
            >
              <CustomerRegister />
            </motion.div>
          }
        />
        <Route
          path="/customer/dashboard"
          element={
            <ProtectedCustomerRoute>
              <motion.div
                key="customer-dashboard"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -50 }}
                transition={{ duration: 0.5 }}
              >
                <CustomerDashboard />
              </motion.div>
            </ProtectedCustomerRoute>
          }
        />
        <Route
          path="/customer/quotes/:id"
          element={
            <ProtectedCustomerRoute>
              <motion.div
                key="quote-details"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.5 }}
              >
                <QuoteDetails />
              </motion.div>
            </ProtectedCustomerRoute>
          }
        />
        <Route
          path="/customer/profile/edit"
          element={
            <ProtectedCustomerRoute>
              <motion.div
                key="edit-profile"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.5 }}
              >
                <EditProfile />
              </motion.div>
            </ProtectedCustomerRoute>
          }
        />
         <Route
          path="/customer/projects/:id"
          element={
            <ProtectedCustomerRoute>
              <motion.div
                key="customerProject-details"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.5 }}
              >
                <CustomerProjectDetails />
              </motion.div>
            </ProtectedCustomerRoute>
          }
        />
        <Route
          path="/customer/payments"
          element={
            <ProtectedCustomerRoute>
              <motion.div
                key="customer-payments"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.5 }}
              >
                <CustomerPayments />
              </motion.div>
            </ProtectedCustomerRoute>
          }
        />
        {/* Redirect routes */}
        <Route
          path="/admin"
          element={<Navigate to="/admin/dashboard" replace />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Router>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </Router>
    </ThemeProvider>
  );
}

export default App;
