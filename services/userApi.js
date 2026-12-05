import apiClient from "./apiClient";

/**
 * User & Authentication API services connecting to backend /api/user routes
 */

export const loginUser = async ({ email, password }) => {
  const response = await apiClient.post("/user/login", { email, password });
  return response.data;
};

export const signupUser = async ({ username, email, password }) => {
  const response = await apiClient.post("/user/signup", { username, email, password });
  return response.data;
};

export const logoutUser = async () => {
  const response = await apiClient.post("/user/logout");
  return response.data;
};

export const forgotPassword = async (email) => {
  const response = await apiClient.post("/user/forgot-password", { email });
  return response.data;
};

export const resetPassword = async ({ token, password }) => {
  const response = await apiClient.post("/user/reset-password", { token, password });
  return response.data;
};

export const verifyOtp = async ({ email, otp }) => {
  const response = await apiClient.post("/user/verify-otp", { email, otp });
  return response.data;
};

export const resendOtp = async (email) => {
  const response = await apiClient.post("/user/resend-otp", { email });
  return response.data;
};

export const getApiUsage = async () => {
  const response = await apiClient.get("/user/usage");
  return response.data;
};

const userApi = {
  loginUser,
  signupUser,
  logoutUser,
  forgotPassword,
  resetPassword,
  verifyOtp,
  resendOtp,
  getApiUsage,
};

export default userApi;
