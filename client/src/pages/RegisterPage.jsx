import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register as registerApi } from '../api/auth';
import './AuthPages.css';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', phone_number: '', department: '', role: 'student', password: '', confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const getPasswordStrength = (pass) => {
    if (pass.length === 0) return '';
    let score = 0;
    if (pass.length > 7) score += 1;
    if (pass.match(/[A-Z]/)) score += 1;
    if (pass.match(/[0-9]/)) score += 1;
    if (pass.match(/[^A-Za-z0-9]/)) score += 1;
    
    if (score < 2) return 'Weak';
    if (score < 4) return 'Medium';
    return 'Strong';
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      await registerApi(formData);
      setSuccess('Registration successful! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  const strength = getPasswordStrength(formData.password);
  const strengthColor = strength === 'Strong' ? 'var(--success)' : strength === 'Medium' ? 'var(--warning)' : 'var(--danger)';

  return (
    <div className="auth-container fade-in">
      <div className="auth-card">
        <h2>Create an Account</h2>
        <p className="auth-subtitle">Join us to book your event tickets</p>
        
        {error && <div className="toast toast-error">{error}</div>}
        {success && <div className="toast toast-success">{success}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Name</label>
            <input type="text" name="name" className="input-base" value={formData.name} onChange={handleChange} required />
          </div>
          
          <div className="form-group">
            <label>Email</label>
            <input type="email" name="email" className="input-base" value={formData.email} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label>Phone Number (Optional)</label>
            <input type="tel" name="phone_number" className="input-base" value={formData.phone_number} onChange={handleChange} placeholder="+1234567890" />
          </div>

          <div className="form-group">
            <label>Department</label>
            <input type="text" name="department" className="input-base" value={formData.department} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label>Role</label>
            <select name="role" className="input-base" value={formData.role} onChange={handleChange}>
              <option value="student">Student</option>
              <option value="faculty">Faculty</option>
            </select>
          </div>

          <div className="form-group">
            <label>Password</label>
            <input type="password" name="password" className="input-base" value={formData.password} onChange={handleChange} required />
            {formData.password && (
              <div style={{ marginTop: '8px', fontSize: '0.8rem' }}>
                Strength: <span style={{ color: strengthColor, fontWeight: 'bold' }}>{strength}</span>
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Confirm Password</label>
            <input type="password" name="confirmPassword" className="input-base" value={formData.confirmPassword} onChange={handleChange} required />
          </div>
          
          <button type="submit" className="btn-primary">Register</button>
        </form>
        
        <p className="auth-redirect">
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
