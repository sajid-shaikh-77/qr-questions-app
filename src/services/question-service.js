import { apiClient } from "./api-client";
import { urls } from "../utils/urls";

const QUESTION_ROOM = import.meta.env.VITE_QUESTION_ROOM?.trim() || "room:main";
const MAX_TEXT_LENGTH = 5000;
const MAX_AUDIO_DATA_URL_LENGTH = 900000;

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        const error = new Error("Could not prepare the audio recording.");
        error.code = "AUDIO_READ_ERROR";
        reject(error);
      }
    };
    reader.onerror = () => {
      const error = new Error("Could not read the audio recording.");
      error.code = "AUDIO_READ_ERROR";
      reject(error);
    };
    reader.readAsDataURL(blob);
  });
}

async function getResponseData(request) {
  const response = await request;
  return response.data?.data;
}

export const questionService = {
  async submit({ text = "", audioBlob = null }) {
    const normalizedText = text.trim();
    if (normalizedText.length > MAX_TEXT_LENGTH) {
      throw new Error(`Questions must be ${MAX_TEXT_LENGTH} characters or fewer.`);
    }

    let audio = null;
    if (audioBlob) {
      audio = await blobToDataUrl(audioBlob);
      if (audio.length > MAX_AUDIO_DATA_URL_LENGTH) {
        const error = new Error("This recording is too large. Please record a shorter question.");
        error.code = "AUDIO_TOO_LARGE";
        throw error;
      }
    }

    if (!normalizedText && !audio) {
      throw new Error("Write a question or record one before submitting.");
    }

    return getResponseData(
      apiClient.post(urls.submitQuestion, {
        room: QUESTION_ROOM,
        text: normalizedText || null,
        audio,
      })
    );
  },

  async getPendingQuestions(signal) {
    const data = await getResponseData(
      apiClient.get(urls.adminQuestions, { signal })
    );
    if (!Array.isArray(data)) {
      throw new Error("The server returned an invalid pending-question list.");
    }
    return data;
  },

  async getSelectedQuestions(signal) {
    const data = await getResponseData(
      apiClient.get(`${urls.adminQuestions}/selected`, { signal })
    );
    if (!Array.isArray(data)) {
      throw new Error("The server returned an invalid selected-question list.");
    }
    return data;
  },

  getQuestionById(questionId, signal) {
    return getResponseData(
      apiClient.get(`${urls.adminQuestions}/${encodeURIComponent(questionId)}`, { signal })
    );
  },

  selectQuestion(questionId) {
    return getResponseData(
      apiClient.patch(`${urls.adminQuestions}/${encodeURIComponent(questionId)}/select`)
    );
  },

  deleteQuestion(questionId) {
    return getResponseData(
      apiClient.delete(`${urls.adminQuestions}/${encodeURIComponent(questionId)}`)
    );
  },
};
