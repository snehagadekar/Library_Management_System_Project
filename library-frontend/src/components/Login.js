import React, { useState } from 'react';
import { authService } from '../services/api';

const Login = ({ onLogin, showRegister, setShowRegister }) => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Clear error when user starts typing
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Basic validation
    if (!formData.username.trim() || !formData.password.trim()) {
      setError('Username and password are required');
      setLoading(false);
      return;
    }

    if (showRegister && formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      if (showRegister) {
        // Registration
        console.log('Registering user:', formData.username);
        const response = await authService.register({
          username: formData.username.trim(),
          password: formData.password.trim()
        });
        
        console.log('Registration response:', response);
        setError('Registration successful! Please login.');
        setShowRegister(false);
        // Clear form
        setFormData({
          username: '',
          password: '',
          confirmPassword: ''
        });
      } else {
        // Login
        console.log('Logging in user:', formData.username);
        const response = await authService.login({
          username: formData.username.trim(),
          password: formData.password.trim()
        });
        
        console.log('Login response:', response);
        
        if (response.data.user) {
          // Store user info in localStorage
          localStorage.setItem('user', JSON.stringify(response.data.user));
          localStorage.setItem('isLoggedIn', 'true');
          
          onLogin(response.data.user);
        } else {
          setError('Login failed: No user data received');
        }
      }
    } catch (err) {
      console.error('Auth error:', err);
      // More detailed error handling
      if (err.response) {
        // Server responded with error status
        const errorMessage = err.response.data?.error || err.response.data?.message || 'Authentication failed';
        setError(`Error: ${errorMessage}`);
      } else if (err.request) {
        // Request made but no response
        setError('Network error: Cannot connect to server. Make sure Spring Boot is running on port 8080.');
      } else {
        // Other errors
        setError(`Error: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-form">
        <h2>{showRegister ? 'Register' : 'Login'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Username:</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              placeholder="Enter your username"
              disabled={loading}
            />
          </div>
          
          <div className="form-group">
            <label>Password:</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Enter your password"
              disabled={loading}
            />
          </div>
          
          {showRegister && (
            <div className="form-group">
              <label>Confirm Password:</label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                placeholder="Confirm your password"
                disabled={loading}
              />
            </div>
          )}
          
          {error && (
            <div className={`message ${error.includes('successful') ? 'success' : 'error'}`}>
              {error}
            </div>
          )}
          
          <button type="submit" disabled={loading} className="btn-login">
            {loading ? 'Processing...' : (showRegister ? 'Register' : 'Login')}
          </button>
        </form>
        
        <div className="auth-switch">
          <button 
            type="button" 
            onClick={() => {
              setShowRegister(!showRegister);
              setError('');
              setFormData({
                username: '',
                password: '',
                confirmPassword: ''
              });
            }}
            className="btn-switch"
            disabled={loading}
          >
            {showRegister 
              ? 'Already have an account? Login' 
              : "Don't have an account? Register"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;