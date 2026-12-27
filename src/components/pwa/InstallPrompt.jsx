import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";
import { Button } from "../ui";

export default function InstallPrompt() {
  const [installEvent, setInstallEvent] = useState(null);
  const [visible, setVisible] = useState(false);
  const [iosPrompt, setIosPrompt] = useState(false);

  useEffect(() => {
    const isIos = /iPad|iPhone|iPod/.test(window.navigator.userAgent);
    const isStandalone =
      window.navigator.standalone === true ||
      window.matchMedia("(display-mode: standalone)").matches;

    if (isIos && !isStandalone) {
      setIosPrompt(true);
      setVisible(true);
    }

    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setInstallEvent(event);
      setVisible(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  if (!visible) return null;

  async function installApp() {
    await installEvent.prompt();
    await installEvent.userChoice;
    setInstallEvent(null);
    setVisible(false);
  }

  return (
    <aside
      className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-md rounded-xl border border-[#064e47]/10 bg-white p-3 shadow-xl sm:left-auto"
      aria-label="Install application"
    >
      {iosPrompt ? (
        <div className="flex items-start gap-3">
          <Share className="mt-0.5 size-5 shrink-0 text-[#064e47]" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-gray-900">Install this app</p>
            <p className="mt-1 text-xs leading-5 text-gray-600">
              Tap <b>Share</b>, then <b>Add to Home Screen</b>.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setVisible(false)}
            className="flex size-8 shrink-0 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100"
            aria-label="Dismiss install instructions"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
      ) : (
        installEvent && (
          <div className="flex items-center gap-3">
            <Button
              type="button"
              onClick={installApp}
              className="h-10 flex-1 bg-[#064e47] text-white hover:bg-[#053f39]"
            >
              <Download className="size-4" aria-hidden="true" />
              Install app
            </Button>
        <button
          type="button"
          onClick={() => setVisible(false)}
          className="flex size-10 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100"
          aria-label="Dismiss install prompt"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
          </div>
        )
      )}
    </aside>
  );
}
