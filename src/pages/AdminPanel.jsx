import { useCallback, useEffect, useRef, useState } from "react";
import { format } from "date-fns";
import {
  CheckCheck,
  Eye,
  Inbox,
  LoaderCircle,
  RefreshCw,
  Settings,
  Trash,
  X,
} from "lucide-react";
import { useAuth } from "../providers/auth-provider";
import { getQuestionApiError } from "../lib/question-api-errors";
import { questionService } from "../services/question-service";
import AdminSettings from "../components/admin/AdminSettings";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../components/ui";

function getQuestionTitle(question) {
  return question.text || "Audio question";
}

function formatQuestionDate(createdAt) {
  const date = new Date(createdAt);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : format(date, "dd/MM/yyyy");
}

export default function AdminPanel() {
  const { logout } = useAuth();
  const [questions, setQuestions] = useState([]);
  const [selectedQuestions, setSelectedQuestions] = useState([]);
  const [activeSection, setActiveSection] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyQuestionIds, setBusyQuestionIds] = useState([]);
  const [detail, setDetail] = useState({
    open: false,
    loading: false,
    error: "",
    question: null,
  });
  const [deleteConfirmation, setDeleteConfirmation] = useState({
    open: false,
    questionId: null,
    questionTitle: "",
  });
  const busyIdsRef = useRef(new Set());

  const loadQuestions = useCallback(async (signal) => {
    setIsLoading(true);
    setLoadError("");

    try {
      const [pending, selected] = await Promise.all([
        questionService.getPendingQuestions(signal),
        questionService.getSelectedQuestions(signal),
      ]);
      setQuestions(pending);
      setSelectedQuestions(selected);
    } catch (error) {
      if (error?.code === "ERR_CANCELED") return;
      if (error?.response?.status === 401) {
        logout();
        return;
      }
      setLoadError(getQuestionApiError(error));
    } finally {
      if (errorIsNotCanceled(signal)) {
        setIsLoading(false);
      }
    }
  }, [logout]);

  useEffect(() => {
    const controller = new AbortController();
    loadQuestions(controller.signal);
    return () => controller.abort();
  }, [loadQuestions]);

  useEffect(() => {
    if (!detail.open) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setDetail({ open: false, loading: false, error: "", question: null });
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [detail.open]);

  useEffect(() => {
    if (!deleteConfirmation.open) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setDeleteConfirmation({ open: false, questionId: null, questionTitle: "" });
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [deleteConfirmation.open]);

  const visibleQuestions = activeSection === "selected"
    ? selectedQuestions
    : questions;

  function setQuestionBusy(questionId, busy) {
    if (busy) {
      busyIdsRef.current.add(questionId);
    } else {
      busyIdsRef.current.delete(questionId);
    }
    setBusyQuestionIds([...busyIdsRef.current]);
  }

  async function selectQuestion(questionId) {
    if (busyIdsRef.current.has(questionId)) return;
    setActionError("");
    setQuestionBusy(questionId, true);

    try {
      const selectedQuestion = await questionService.selectQuestion(questionId);
      setQuestions((current) => current.filter((question) => question.id !== questionId));
      setSelectedQuestions((current) => [
        selectedQuestion,
        ...current.filter((question) => question.id !== questionId),
      ]);
    } catch (error) {
      if (error?.response?.status === 401) {
        logout();
        return;
      }
      setActionError(getQuestionApiError(error, "select"));
    } finally {
      setQuestionBusy(questionId, false);
    }
  }

  async function deleteQuestion(questionId) {
    if (busyIdsRef.current.has(questionId)) return;
    setActionError("");
    setQuestionBusy(questionId, true);

    try {
      await questionService.deleteQuestion(questionId);
      setQuestions((current) => current.filter((question) => question.id !== questionId));
      setSelectedQuestions((current) => current.filter((question) => question.id !== questionId));
      setDetail((current) => current.question?.id === questionId
        ? { open: false, loading: false, error: "", question: null }
        : current);
    } catch (error) {
      if (error?.response?.status === 401) {
        logout();
        return;
      }
      setActionError(getQuestionApiError(error, "delete"));
    } finally {
      setQuestionBusy(questionId, false);
      setDeleteConfirmation({ open: false, questionId: null, questionTitle: "" });
    }
  }

  async function showQuestionDetails(questionId) {
    setDetail({ open: true, loading: true, error: "", question: null });
    try {
      const question = await questionService.getQuestionById(questionId);
      setDetail({ open: true, loading: false, error: "", question });
    } catch (error) {
      if (error?.response?.status === 401) {
        logout();
        return;
      }
      setDetail({
        open: true,
        loading: false,
        error: getQuestionApiError(error, "details"),
        question: null,
      });
    }
  }

  return (
    <div className="h-full p-3 sm:p-6">
      <div className="mx-auto flex h-full max-w-6xl flex-col overflow-hidden rounded-xl border bg-white shadow-sm md:flex-row">
        <aside className="flex shrink-0 flex-col border-b bg-[#f8faf9] p-3 md:w-64 md:border-b-0 md:border-r md:p-4">
          <nav className="grid flex-1 grid-cols-3 gap-1.5 md:flex md:flex-col" aria-label="Admin sections">
            <button
              type="button"
              onClick={() => setActiveSection("all")}
              aria-current={activeSection === "all" ? "page" : undefined}
              className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-xs font-medium md:min-h-11 md:flex-row md:gap-2 md:px-3 md:text-sm ${
                activeSection === "all"
                  ? "bg-[#064e47] text-white"
                  : "text-gray-700 hover:bg-[#064e47]/5"
              }`}
            >
              <span className="flex items-center gap-1.5">
                <Inbox className="size-4 shrink-0" />
                <span>All</span>
              </span>
              <span className="rounded-full bg-black/5 px-1.5 py-0.5 text-[10px] md:ml-auto md:bg-white/20 md:text-xs">
                {questions.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSection("selected")}
              aria-current={activeSection === "selected" ? "page" : undefined}
              className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-xs font-medium md:min-h-11 md:flex-row md:gap-2 md:px-3 md:text-sm ${
                activeSection === "selected"
                  ? "bg-[#064e47] text-white"
                  : "text-gray-700 hover:bg-[#064e47]/5"
              }`}
            >
              <span className="flex items-center gap-1.5">
                <CheckCheck className="size-4 shrink-0" />
                <span>Selected</span>
              </span>
              <span className="rounded-full bg-black/5 px-1.5 py-0.5 text-[10px] md:ml-auto md:bg-white/20 md:text-xs">
                {selectedQuestions.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSection("settings")}
              aria-current={activeSection === "settings" ? "page" : undefined}
              className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-xs font-medium md:hidden ${
                activeSection === "settings"
                  ? "bg-[#064e47] text-white"
                  : "text-gray-700 hover:bg-[#064e47]/5"
              }`}
            >
              <Settings className="size-4" />
              <span>Settings</span>
            </button>
          </nav>

          <button
            type="button"
            onClick={() => setActiveSection("settings")}
            aria-current={activeSection === "settings" ? "page" : undefined}
            className={`mt-2 hidden items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium md:mt-auto md:flex ${
              activeSection === "settings"
                ? "bg-[#064e47] text-white"
                : "text-gray-700 hover:bg-[#064e47]/5"
            }`}
          >
            <Settings className="size-4" />
            Settings
          </button>
        </aside>

        <main className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
          {activeSection === "settings" ? (
            <AdminSettings />
          ) : (
            <Card className="h-full shadow-none">
              <CardHeader className="flex flex-row items-center justify-between pb-4">
                <CardTitle>
                  {activeSection === "selected" ? "Selected Questions" : "All Questions"}
                </CardTitle>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => loadQuestions()}
                  disabled={isLoading}
                  aria-label="Refresh questions"
                >
                  <RefreshCw className={`size-4 ${isLoading ? "animate-spin" : ""}`} />
                </Button>
              </CardHeader>
              <CardContent className="min-h-0 flex-1 overflow-y-auto pb-6">
                {loadError && (
                  <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800" role="alert">
                    {loadError}
                  </p>
                )}
                {actionError && (
                  <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800" role="alert">
                    {actionError}
                  </p>
                )}

                {isLoading ? (
                  <div className="flex min-h-40 items-center justify-center" role="status" aria-label="Loading questions">
                    <LoaderCircle className="size-7 animate-spin text-[#064e47]" />
                  </div>
                ) : visibleQuestions.length === 0 ? (
                  <div className="rounded-lg border border-dashed px-4 py-10 text-center text-sm text-gray-500">
                    {activeSection === "selected"
                      ? "No selected questions yet."
                      : "There are no pending questions."}
                  </div>
                ) : (
                  <ul className="space-y-4">
                    {visibleQuestions.map((question) => {
                      const isSelected = activeSection === "selected";
                      const isBusy = busyQuestionIds.includes(question.id);

                      return (
                        <li key={question.id} className="rounded-lg border p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <p className="whitespace-pre-wrap break-words text-sm font-medium text-gray-900">
                                {getQuestionTitle(question)}
                              </p>
                              <p className="mt-1 text-xs text-gray-500">
                                {formatQuestionDate(question.createdAt)}
                                {question.status ? ` · ${question.status}` : ""}
                              </p>
                            </div>
                            <div className="flex shrink-0 gap-2">
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    onClick={() => showQuestionDetails(question.id)}
                                    aria-label="View question details"
                                  >
                                    <Eye />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>View details</TooltipContent>
                              </Tooltip>

                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    type="button"
                                    onClick={() => setDeleteConfirmation({
                                      open: true,
                                      questionId: question.id,
                                      questionTitle: getQuestionTitle(question),
                                    })}
                                    disabled={isBusy}
                                    className="border border-red-700 bg-white text-red-700 hover:bg-red-50"
                                    aria-label="Delete question"
                                  >
                                    {isBusy ? <LoaderCircle className="animate-spin" /> : <Trash />}
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Delete</TooltipContent>
                              </Tooltip>

                              {isSelected ? (
                                <Button
                                  type="button"
                                  disabled
                                  className="border border-[#064e47] bg-[#064e47] text-white"
                                  aria-label="Question is selected"
                                >
                                  <CheckCheck />
                                </Button>
                              ) : (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      type="button"
                                      onClick={() => selectQuestion(question.id)}
                                      disabled={isBusy}
                                      className="border border-green-700 bg-white text-green-700 hover:bg-green-50"
                                      aria-label="Move question to selected"
                                    >
                                      {isBusy ? <LoaderCircle className="animate-spin" /> : <CheckCheck />}
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>Move to selected</TooltipContent>
                                </Tooltip>
                              )}
                            </div>
                          </div>

                          {question.audio && (
                            <audio
                              controls
                              preload="none"
                              src={question.audio}
                              className="mt-3 w-full"
                              aria-label="Question audio"
                            />
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </CardContent>
            </Card>
          )}
        </main>
      </div>

      {deleteConfirmation.open && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !busyIdsRef.current.has(deleteConfirmation.questionId)) {
              setDeleteConfirmation({ open: false, questionId: null, questionTitle: "" });
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-confirmation-title"
            aria-describedby="delete-confirmation-description"
            className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl sm:p-6"
          >
            <h2 id="delete-confirmation-title" className="text-lg font-semibold text-red-700">
              Delete question
            </h2>
            <p id="delete-confirmation-description" className="mt-2 text-sm text-gray-600">
              Are you sure you want to delete this question?
            </p>
            {deleteConfirmation.questionTitle && (
              <p className="mt-3 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900">
                {deleteConfirmation.questionTitle}
              </p>
            )}
            <div className="mt-5 flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeleteConfirmation({ open: false, questionId: null, questionTitle: "" })}
                disabled={busyIdsRef.current.has(deleteConfirmation.questionId)}
              >
                No
              </Button>
              <Button
                type="button"
                onClick={() => deleteQuestion(deleteConfirmation.questionId)}
                disabled={busyIdsRef.current.has(deleteConfirmation.questionId)}
                className="bg-red-700 text-white hover:bg-red-800"
              >
                {busyIdsRef.current.has(deleteConfirmation.questionId) ? (
                  <LoaderCircle className="animate-spin" />
                ) : (
                  "Yes"
                )}
              </Button>
            </div>
          </section>
        </div>
      )}

      {detail.open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setDetail({ open: false, loading: false, error: "", question: null });
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="question-detail-title"
            className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-5 shadow-xl sm:p-6"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 id="question-detail-title" className="text-lg font-semibold text-[#064e47]">
                Question details
              </h2>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setDetail({ open: false, loading: false, error: "", question: null })}
                aria-label="Close question details"
              >
                <X />
              </Button>
            </div>

            {detail.loading ? (
              <div className="flex min-h-32 items-center justify-center" role="status" aria-label="Loading question details">
                <LoaderCircle className="size-7 animate-spin text-[#064e47]" />
              </div>
            ) : detail.error ? (
              <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800" role="alert">
                {detail.error}
              </p>
            ) : detail.question && (
              <div className="mt-4 space-y-4">
                <dl className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-xs text-gray-500">Submitted</dt>
                    <dd className="mt-1 text-gray-900">{formatQuestionDate(detail.question.createdAt)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-gray-500">Status</dt>
                    <dd className="mt-1 capitalize text-gray-900">{detail.question.status || "pending"}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-xs text-gray-500">Room</dt>
                    <dd className="mt-1 break-all text-gray-900">{detail.question.room}</dd>
                  </div>
                </dl>
                {detail.question.text && (
                  <div>
                    <h3 className="text-xs font-medium text-gray-500">Question</h3>
                    <p className="mt-1 whitespace-pre-wrap break-words text-sm text-gray-900">
                      {detail.question.text}
                    </p>
                  </div>
                )}
                {detail.question.audio && (
                  <div>
                    <h3 className="text-xs font-medium text-gray-500">Audio</h3>
                    <audio
                      controls
                      preload="none"
                      src={detail.question.audio}
                      className="mt-2 w-full"
                      aria-label="Question audio"
                    />
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

function errorIsNotCanceled(signal) {
  return !signal?.aborted;
}
