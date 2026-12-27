export function getQuestionApiError(error, action = "load") {
  if (error?.code === "ERR_CANCELED") return "";
  if (error?.code === "AUDIO_TOO_LARGE") return error.message;
  if (error?.code === "AUDIO_READ_ERROR") return error.message;

  const status = error?.response?.status;
  if (!error?.response) {
    return "Could not reach the server. Check your connection and try again.";
  }
  if (status === 401) {
    return "Your admin session has expired. Please log in again.";
  }
  if (status === 404 && action === "submit") {
    return "The question room is not available right now. Please try again later.";
  }
  if (status === 404) {
    if (action === "load") {
      return "The question API route was not found. Check that the backend deployment has the documented endpoints.";
    }
    return "This question is no longer available. Refresh the list and try again.";
  }
  if (status === 409) {
    return "This question is no longer pending.";
  }
  if (status === 429) {
    return "Too many questions were submitted recently. Please wait and try again.";
  }
  if (status === 400 && action === "submit") {
    return error.response.data?.message || "Check your question and try again.";
  }
  if (status >= 500) {
    return "The server is temporarily unavailable. Please try again.";
  }

  return error.response.data?.message || "Something went wrong. Please try again.";
}
