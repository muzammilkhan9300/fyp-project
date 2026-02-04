// components/TestAuth.jsx (Temporary - remove after testing)
import React from 'react';
import { useAuth } from '../contexts/AuthContext';

const TestAuth = () => {
  const { currentUser, createAdminUser, isAdmin } = useAuth();

  const handleCreateAdmin = async () => {
    try {
      const result = await createAdminUser();
      alert(`Admin created: ${result.message}`);
    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  };

  return (
    <div style={{ padding: '20px', background: '#1e293b', color: 'white' }}>
      <h3>Auth Debug Info</h3>
      <p><strong>Current User:</strong> {currentUser ? JSON.stringify(currentUser) : 'None'}</p>
      <p><strong>Is Admin:</strong> {isAdmin() ? 'Yes' : 'No'}</p>
      <button onClick={handleCreateAdmin} style={{ padding: '10px', margin: '10px' }}>
        Create Admin User
      </button>
    </div>
  );
};

export default TestAuth;