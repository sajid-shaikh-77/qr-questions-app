import { useEffect, useRef, useState } from "react";
import PermissionHelpModal from "../dialog/PermissionHelpModal";
import { Button, Tooltip, TooltipContent, TooltipTrigger } from "../ui";
import { Mic, Square, X } from "lucide-react";
import { Player } from '@lottiefiles/react-lottie-player';
import recordingAnimation from '../../assets/recording.json'
// import { DotLottieReact } from '@lottiefiles/dotlottie-react';

const MAX_DURATION = 60;

export default function RecorderNew({ onSave, text, setText, isRecording, setIsRecording }) {
  const [recording, setRecording] = useState(false);
  const [timeLeft, setTimeLeft] = useState(MAX_DURATION);
  const [showHelp, setShowHelp] = useState(false);

  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const isCanceledRef = useRef(false);

  useEffect(() => () => {
    isCanceledRef.current = true;
    clearInterval(timerRef.current);
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }
    streamRef.current?.getTracks().forEach(track => track.stop());
  }, []);

  async function start() {
    if (text && setText) {
      setText("")
    }
    try {

      setIsRecording(true)
      // 🔥 DO NOT pre-check permission
      // Let the browser handle permission popup
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true
      });

      streamRef.current = stream;

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = e => {
        if (e.data.size) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        if (isCanceledRef.current) {
          chunksRef.current = [];
          return;
        }
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType
        });

        const dataUrl = URL.createObjectURL(blob);
        onSave?.({ blob, dataUrl });

        stream.getTracks().forEach(track => track.stop());
      };
      isCanceledRef.current = false;
      recorder.start();
      setRecording(true);
      setTimeLeft(MAX_DURATION);

      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            stop();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err) {
      console.error("Mic permission error:", err);
      clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach(track => track.stop());
      streamRef.current = null;
      setRecording(false);
      setIsRecording(false);
      setShowHelp(true);
    }
  }

  function stop() {
    clearInterval(timerRef.current);
    setRecording(false);
    setIsRecording(false)
    mediaRecorderRef.current?.stop();
  }
  function cencel() {
    // Mark this stop as cancel
    isCanceledRef.current = true;

    // Stop timer
    clearInterval(timerRef.current);

    // Stop recorder safely
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }

    // Stop mic stream
    streamRef.current?.getTracks().forEach(track => track.stop());

    // Clear audio data
    chunksRef.current = [];

    // Reset UI
    setRecording(false);
    setIsRecording(false)
    setTimeLeft(MAX_DURATION);
  }
  return (
    <div className="mt-3 w-full min-w-0">
      {recording && (
        <div className="mx-auto w-full max-w-sm rounded-xl border border-red-100 bg-red-50/60 p-3 sm:p-4">
          <div className="flex min-w-0 items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <span className="size-2 shrink-0 animate-pulse rounded-full bg-red-600" aria-hidden="true" />
              <span className="truncate text-sm font-semibold text-gray-800">Recording</span>
            </div>
            <span className="shrink-0 whitespace-nowrap rounded-full bg-white px-3 py-1 text-sm font-semibold tabular-nums text-red-700">
              {timeLeft}s left
            </span>
          </div>
          <Player
            autoplay
            loop
            src={recordingAnimation}
            style={{ height: "76px", width: "100%" }}
          />
          <div className="mt-1 flex items-center justify-center gap-3">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  size="lg"
                  onClick={stop}
                  aria-label="Stop recording"
                  className="size-11 bg-red-600 p-0 text-white hover:bg-red-500"
                >
                  <Square className="size-4 fill-current" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Stop Recording</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={cencel}
                  aria-label="Cancel recording"
                  className="size-11 bg-white p-0"
                >
                  <X className="size-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Cancel Recording</TooltipContent>
            </Tooltip>
          </div>
        </div>
      )}
      {!recording && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              size="lg"
              onClick={start}
              className="bg-[#064e47] text-white transition hover:scale-105 hover:bg-[#064e47]"
            >
              <Mic />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Start Recording</TooltipContent>
        </Tooltip>
      )}
      <PermissionHelpModal
        open={showHelp}
        onClose={() => setShowHelp(false)}
      />
    </div>
  );
}
