import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { forgotPassword, resetPassword } from '../api/auth';
import './AuthPages.css';

const ForgotPasswordPage = () => {
  const [formData, setFormData] = useState({ email: '', newPassword: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [step, setStep] = useState(1);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const data = await forgotPassword({ email: formData.email });
      setSuccess(data.message || 'User verified. Proceed to reset password.');
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to verify user');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const data = await resetPassword({ 
        email: formData.email, 
        newPassword: formData.newPassword 
      });
      setSuccess(data.message || 'Password reset successful');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password');
    }
  };

  return (
    <div className="auth-container fade-in">
      <div className="auth-card">
        <h2>Reset Password</h2>
        <p className="auth-subtitle">
          {step === 1 ? 'Enter your email to verify your account' : 'Enter your new password'}
        </p>
        
        {error && <div className="toast toast-error">{error}</div>}
        {success && <div className="toast toast-success">{success}</div>}

        {step === 1 ? (
          <form onSubmit={handleRequestOtp} className="auth-form">
            <div className="form-group">
              <label>Email</label>
              <input 
                type="email" 
                name="email" 
                className="input-base" 
                value={formData.email} 
                onChange={handleChange} 
                required 
              />
            </div>
            <button type="submit" className="btn-primary">
              Verify Email
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="auth-form">
            <div className="form-group">
              <label>New Password</label>
              <input 
                type="password" 
                name="newPassword" 
                className="input-base" 
                value={formData.newPassword} 
                onChange={handleChange} 
                required 
                placeholder="Enter new password"
              />
            </div>
            <button type="submit" className="btn-primary">
              Reset Password
            </button>
          </form>
        )}
        
        <p className="auth-redirect">
          Remember your password? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
