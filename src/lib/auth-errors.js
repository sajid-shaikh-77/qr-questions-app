export function getResetTokenError(error) {
  const status = error?.response?.status;

  if (status === 410) {
    return "This reset link has expired or has already been used.";
  }
  if (status === 404 || status === 400 || status === 401 || status === 409) {
    return "This password reset link is invalid or no longer available.";
  }
  if (!error?.response) {
    return "We could not verify this reset link. Check your connection and try again.";
  }
  return "This password reset link could not be verified.";
}

export function getResetPasswordError(error) {
  const status = error?.response?.status;

  if (status === 410 || status === 409) {
    return "This reset link has expired or has already been used.";
  }
  if (status === 404 || status === 401) {
    return "This reset link is invalid or no longer available.";
  }
  if (status === 400) {
    return "The password could not be updated. Use a strong password and try again.";
  }
  if (!error?.response) {
    return "We could not reset your password. Check your connection and try again.";
  }
  return "We could not reset your password. Please try again.";
}

export function getChangePasswordError(error) {
  const status = error?.response?.status;

  if (status === 400) {
    return "The current password is incorrect, or the new password does not meet the requirements.";
  }
  if (!error?.response) {
    return "We could not update your password. Check your connection and try again.";
  }
  return "We could not update your password. Please try again.";
}
