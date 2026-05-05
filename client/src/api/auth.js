import axios from 'axios';

const API_URL = 'http://localhost:5000/api/auth';

export const register = async (userData) => {
  const response = await axios.post(`${API_URL}/register`, userData);
  return response.data;
};

export const login = async (userData) => {
  const response = await axios.post(`${API_URL}/login`, userData);
  return response.data;
};

export const verifyOtp = async (data) => {
  const response = await axios.post(`${API_URL}/verify-otp`, data);
  return response.data;
};

export const forgotPassword = async (data) => {
  const response = await axios.post(`${API_URL}/forgot-password`, data);
  return response.data;
};

export const resetPassword = async (data) => {
  const response = await axios.post(`${API_URL}/reset-password`, data);
  return response.data;
};
