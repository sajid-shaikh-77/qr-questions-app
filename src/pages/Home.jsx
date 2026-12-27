import { useEffect, useRef, useState } from 'react'
import { AudioLines, CheckCircle2, FileAudio, LoaderCircle, Mic, PencilLine, RotateCcw, ShieldCheck, X } from 'lucide-react'
import { Button, Card, CardContent, Textarea } from '../components/ui'
import RecorderNew from '../components/features/RecoderNew'
import { questionService } from '../services/question-service'
import { getQuestionApiError } from '../lib/question-api-errors'

const Home = () => {
  const [inputMode, setInputMode] = useState('write')
  const [text, setText] = useState('')
  const [savedAudio, setSavedAudio] = useState(null)
  const [isRecording, setIsRecording] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [submitted, setSubmitted] = useState(false)
  const submitLockRef = useRef(false)

  useEffect(() => () => {
    if (savedAudio?.previewUrl) URL.revokeObjectURL(savedAudio.previewUrl)
  }, [savedAudio])

  function handleSaveAudio({ blob, dataUrl }) {
    setError("")
    setSubmitted(false)
    setSavedAudio({ blob, previewUrl: dataUrl })
  }

  async function submitQuestion(e) {
    e.preventDefault();
    const questionText = inputMode === 'write' ? text.trim() : ''
    const audioBlob = inputMode === 'record' ? savedAudio?.blob : null
    if ((!questionText && !audioBlob) || isSubmitting || submitLockRef.current) return

    setError("")
    submitLockRef.current = true
    setIsSubmitting(true)
    try {
      await questionService.submit({ text: questionText, audioBlob })
      setSavedAudio(null)
      setText('')
      setInputMode('write')
      setSubmitted(true)
    } catch (submitError) {
      setError(getQuestionApiError(submitError, "submit"))
    } finally {
      submitLockRef.current = false
      setIsSubmitting(false)
    }
  }

  function chooseMode(mode) {
    setInputMode(mode)
    setError("")
    setSubmitted(false)
    if (mode !== 'record') {
      setSavedAudio(null)
      setIsRecording(false)
    }
  }

  function clearAudio() {
    setSavedAudio(null)
    setError("")
    setSubmitted(false)
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-7 text-center">
        <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#064e47]/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-[#064e47]">
          <AudioLines className="size-4" aria-hidden="true" />
          Your question matters
        </span>
        <h1 className="text-3xl font-semibold tracking-tight text-[#064e47] sm:text-4xl">
          Ask your question
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-gray-600 sm:text-base">
          Write your question or record a voice message. Choose what feels easiest.
        </p>
      </div>

      <Card className="mx-auto max-w-2xl overflow-hidden border-0 shadow-lg shadow-[#064e47]/10">
        <div className="h-1.5 bg-gradient-to-r from-[#064e47] via-[#0f766e] to-[#a7d8c6]" />
        <CardContent className="p-5 sm:p-8">
          {submitted ? (
            <div className="py-5 text-center" role="status" aria-live="polite">
              <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-green-50 text-green-700">
                <CheckCircle2 className="size-8" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-xl font-semibold text-gray-900">Question received</h2>
              <p className="mt-2 text-sm text-gray-600">Thank you for sharing your question.</p>
              <Button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-6 bg-[#064e47] text-white hover:bg-[#053f39]"
              >
                Ask another question
              </Button>
            </div>
          ) : (
            <form onSubmit={submitQuestion}>
              <div className="mb-5 grid grid-cols-2 rounded-xl bg-[#f1f5f3] p-1" role="group" aria-label="Choose how to ask">
                <button
                  type="button"
                  onClick={() => chooseMode('write')}
                  disabled={isRecording}
                  aria-pressed={inputMode === 'write'}
                  className={`flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    inputMode === 'write'
                      ? 'bg-white text-[#064e47] shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <PencilLine className="size-4" aria-hidden="true" />
                  Write
                </button>
                <button
                  type="button"
                  onClick={() => chooseMode('record')}
                  aria-pressed={inputMode === 'record'}
                  className={`flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium transition ${
                    inputMode === 'record'
                      ? 'bg-white text-[#064e47] shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Mic className="size-4" aria-hidden="true" />
                  Record
                </button>
              </div>

              {inputMode === 'write' ? (
                <div>
                  <label htmlFor="question-text" className="mb-2 block text-sm font-medium text-gray-800">
                    Write your question
                  </label>
                  <Textarea
                    id="question-text"
                    rows={6}
                    value={text}
                    maxLength={5000}
                    onChange={(event) => {
                      setText(event.target.value)
                      setError("")
                    }}
                    placeholder="Type your question here..."
                    className="min-h-36 resize-y rounded-xl border-gray-200 bg-white p-3 text-base focus-visible:border-[#064e47] focus-visible:ring-[#064e47]/20"
                  />
                  <p className="mt-1 text-right text-xs text-gray-500" aria-live="polite">
                    {text.length}/5000
                  </p>
                </div>
              ) : (
                !savedAudio ? (
                  <div className="rounded-2xl border border-dashed border-[#064e47]/25 bg-[#f7fbf9] px-4 py-8 text-center sm:px-8 sm:py-10">
                    <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#064e47] text-white shadow-md shadow-[#064e47]/20">
                      <Mic className="size-7" aria-hidden="true" />
                    </span>
                    <h2 className="mt-4 text-lg font-semibold text-gray-900">Record your question</h2>
                    <p className="mt-1 text-sm text-gray-600">Speak clearly. You can listen before sending.</p>
                    <div className="mt-4">
                      <RecorderNew
                        onSave={handleSaveAudio}
                        isRecording={isRecording}
                        setIsRecording={setIsRecording}
                      />
                    </div>
                  </div>
                ) : (
                <div className="rounded-2xl border border-[#064e47]/15 bg-[#f7fbf9] p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#064e47]/10 text-[#064e47]">
                        <FileAudio className="size-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <h2 className="font-medium text-gray-900">Audio ready</h2>
                        <p className="truncate text-xs text-gray-500">{savedAudio.name || "Recorded question"}</p>
                      </div>
                    </div>
                    <Button type="button" variant="outline" size="icon" onClick={clearAudio} aria-label="Remove audio">
                      <X className="size-4" />
                    </Button>
                  </div>
                  <audio controls src={savedAudio.previewUrl} className="mt-4 w-full" aria-label="Audio question preview" />
                  <Button
                    type="button"
                    variant="outline"
                    className="mt-3 w-full"
                    onClick={clearAudio}
                  >
                    <RotateCcw className="size-4" aria-hidden="true" />
                    Record or choose again
                  </Button>
                </div>
                )
              )}

              {error && (
                <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800" role="alert">
                  {error}
                </p>
              )}

              {(inputMode === 'write' ? !!text.trim() : !!savedAudio) && (
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-5 h-12 w-full bg-[#064e47] text-base text-white hover:bg-[#053f39]"
                >
                  {isSubmitting ? (
                    <>
                      <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                      Sending question...
                    </>
                  ) : (
                    "Send question"
                  )}
                </Button>
              )}
            </form>
          )}

          <div className="mt-5 flex items-start justify-center gap-2 text-center text-xs leading-5 text-gray-500">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#0f766e]" aria-hidden="true" />
            <p>Your question is submitted anonymously and can only be viewed by admins.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default Home
