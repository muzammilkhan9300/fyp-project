// src/components/Customer/ProtectedCustomerRoute.jsx
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const ProtectedCustomerRoute = ({ children }) => {
  const navigate = useNavigate();
  
  useEffect(() => {
    // Check for customer authentication
    const customerToken = localStorage.getItem('customerToken');
    const customerData = localStorage.getItem('customerData');
    
    console.log("🔍 ProtectedCustomerRoute - Checking auth:");
    console.log("  - customerToken:", !!customerToken);
    console.log("  - customerData:", customerData);
    
    if (!customerToken || !customerData) {
      console.log("🚫 No customer auth, redirecting to login");
      navigate('/customer/login');
      return;
    }
    
    try {
      const parsedCustomer = JSON.parse(customerData);
      console.log("🔍 Customer data:", parsedCustomer);
      
      // Optional: Check if user has customer role
      if (parsedCustomer.role && parsedCustomer.role !== 'customer') {
        console.log("🚫 User is not a customer, redirecting");
        navigate('/customer/login');
      }
    } catch (error) {
      console.error("❌ Error parsing customer data:", error);
      navigate('/customer/login');
    }
  }, [navigate]);

  // Check if we have customer auth before rendering
  const customerToken = localStorage.getItem('customerToken');
  const customerData = localStorage.getItem('customerData');
  
  if (!customerToken || !customerData) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        flexDirection: 'column'
      }}>
        <div>Checking authentication...</div>
      </div>
    );
  }

  return children;
};

export default ProtectedCustomerRoute;