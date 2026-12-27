import { apiClient } from "./api-client";
import { urls } from "../utils/urls";

export const authService = {
  login(credentials) {
    return apiClient.post(urls.login, credentials);
  },

  changePassword(passwords) {
    return apiClient.post(urls.changeAdminPassword, passwords);
  },

  forgotPassword(email) {
    return apiClient.post(urls.forgotPassword, { email });
  },

  validateResetToken(token, signal) {
    return apiClient.get(urls.validateResetPassword, {
      params: { token },
      signal,
    });
  },

  resetPassword(token, password, signal) {
    return apiClient.post(
      urls.resetPassword,
      { token, password },
      { signal }
    );
  },
};
