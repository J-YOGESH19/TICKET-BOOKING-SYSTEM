import axios from 'axios';

const API_URL = 'http://localhost:5000/api/bookings';

export const createOrder = async (bookingData) => {
  const response = await axios.post(`${API_URL}/create-order`, bookingData);
  return response.data;
};

export const verifyPayment = async (paymentData) => {
  const response = await axios.post(`${API_URL}/verify-payment`, paymentData);
  return response.data;
};

export const getMyBookings = async () => {
  const response = await axios.get(`${API_URL}/my`);
  return response.data;
};

export const cancelBooking = async (id) => {
  const response = await axios.delete(`${API_URL}/${id}`);
  return response.data;
};

export const getAllBookings = async () => {
  const response = await axios.get(`${API_URL}/all`);
  return response.data;
};
