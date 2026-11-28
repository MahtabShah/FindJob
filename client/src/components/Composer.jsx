import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  FileText,
  Mic,
  MicOff,
  Paperclip,
  Square,
  X,
} from "lucide-react";

export const Composer = ({
  value,
  onChange,
  onSend,
  onStop,
  isStreaming,
  placeholder = "Message to MyCareer",
  autoFocus = false,
}) => {
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);

  const [attachments, setAttachments] = useState([]);
  const [attachError, setAttachError] = useState(null);
  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const nextHeight = Math.min(el.scrollHeight, 200);
    el.style.height = `${Math.max(nextHeight, 24)}px`;
  }, [value]);

  useEffect(() => {
    if (autoFocus && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const canSend =
    (value.trim().length > 0 || attachments.length > 0) && !isStreaming;

  const handleSubmit = () => {
    if (!canSend) return;
    const currentAttachments = attachments;
    setAttachments([]);
    setAttachError(null);
    onSend(currentAttachments);
    if (textareaRef.current) {
      textareaRef.current.style.height = "24px";
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (isStreaming) return;
      handleSubmit();
    }
  };

  const handleFileChange = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setAttachError(null);

    const nextAttachments = [];

    for (const file of Array.from(files)) {
      const isPdf =
        file.type === "application/pdf" || /\.pdf$/i.test(file.name);
      const maxSize = isPdf ? 10 * 1024 * 1024 : 5 * 1024 * 1024;

      if (file.size > maxSize) {
        setAttachError(
          `"${file.name}" exceeds the ${isPdf ? "10 MB" : "5 MB"} limit.`,
        );
        continue;
      }

      if (isPdf) {
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ""));
          reader.onerror = () => reject(new Error("Failed to read PDF"));
          reader.readAsDataURL(file);
        });
        nextAttachments.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          mimeType: "application/pdf",
          size: file.size,
          data: dataUrl,
          kind: "pdf",
        });
      } else if (file.type.startsWith("image/")) {
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ""));
          reader.onerror = () => reject(new Error("Failed to read image"));
          reader.readAsDataURL(file);
        });
        nextAttachments.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          mimeType: file.type,
          size: file.size,
          data: dataUrl,
          kind: "image",
        });
      } else if (
        file.type.startsWith("text/") ||
        /\.(txt|md|json|csv|ts|tsx|js|jsx|py|html|css|yml|yaml|xml)$/i.test(
          file.name,
        )
      ) {
        const text = await file.text();
        nextAttachments.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          mimeType: file.type || "text/plain",
          size: file.size,
          data: text.slice(0, 60000),
          kind: "text",
        });
      } else {
        setAttachError(
          `Unsupported file type for "${file.name}". Attach a PDF resume, image, or text/code file.`,
        );
      }
    }

    if (nextAttachments.length > 0) {
      setAttachments((prev) => [...prev, ...nextAttachments].slice(0, 4));
    }

    e.target.value = "";
  };

  const handleRemoveAttachment = (id) => {
    setAttachments((prev) => prev.filter((item) => item.id !== id));
  };

  const handleVoiceToggle = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const RecognitionCtor =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!RecognitionCtor) {
      setAttachError("Voice dictation is not supported in this browser.");
      return;
    }

    setAttachError(null);
    const recognition = new RecognitionCtor();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((r) => r[0]?.transcript ?? "")
        .join(" ")
        .trim();
      if (transcript) {
        onChange(value ? `${value.trimEnd()} ${transcript}` : transcript);
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      {attachError && (
        <div className="mb-2 flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-[#f4f4f4] dark:bg-[#2f2f2f] text-xs text-[#b91c1c] dark:text-[#fca5a5] border border-black/10 dark:border-white/10">
          <span>{attachError}</span>
          <button
            type="button"
            onClick={() => setAttachError(null)}
            className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            aria-label="Dismiss error">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="rounded-[26px] bg-[#f4f4f4] dark:bg-[#2f2f2f] border border-black/10 dark:border-white/10 px-3.5 py-2.5 shadow-xs transition-colors focus-within:border-black/20 dark:focus-within:border-white/20">
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 pb-2.5 pt-0.5 px-1">
            {attachments.map((att) => (
              <div
                key={att.id}
                className="relative group flex items-center gap-2 rounded-xl bg-white dark:bg-[#212121] border border-black/10 dark:border-white/10 p-1.5 pr-7 max-w-[200px]">
                {att.kind === "image" ? (
                  <img
                    src={att.data}
                    alt={att.name}
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded-lg object-cover shrink-0"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-lg bg-[#f4f4f4] dark:bg-[#2f2f2f] flex flex-col items-center justify-center shrink-0">
                    <FileText className="w-4 h-4 text-[#5d5d5d] dark:text-[#b4b4b4]" />
                    {att.kind === "pdf" && (
                      <span className="text-[9px] font-semibold uppercase leading-none mt-0.5 text-[#5d5d5d] dark:text-[#b4b4b4]">
                        PDF
                      </span>
                    )}
                  </div>
                )}
                <span className="text-xs truncate text-[#0d0d0d] dark:text-[#ececec]">
                  {att.name}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveAttachment(att.id)}
                  className="absolute top-1.5 right-1.5 p-0.5 rounded-full bg-black/10 dark:bg-white/15 hover:bg-black/20 dark:hover:bg-white/25 text-[#0d0d0d] dark:text-white cursor-pointer"
                  aria-label={`Remove ${att.name}`}>
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label="Message input"
          className="w-full resize-none bg-transparent px-1.5 py-1 text-[15.5px] leading-6 text-[#0d0d0d] dark:text-[#ececec] placeholder:text-[#737373] dark:placeholder:text-[#9b9b9b] focus:outline-none max-h-[200px]"
        />

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-1.5">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,application/pdf,image/*,.txt,.md,.json,.csv,.ts,.tsx,.js,.jsx,.py,.html,.css,.yml,.yaml,.xml"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => {
                alert("Comming soon");
                return;
                fileInputRef.current?.click();
              }}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full text-[#5d5d5d] dark:text-[#b4b4b4] hover:bg-black/8 dark:hover:bg-white/10 hover:text-[#0d0d0d] dark:hover:text-white transition-colors cursor-pointer"
              title="Attach resume PDF, files, or images"
              aria-label="Attach resume PDF, files, or images">
              <Paperclip className="w-[18px] h-[18px]" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleVoiceToggle}
              className={`inline-flex items-center justify-center w-9 h-9 rounded-full transition-colors cursor-pointer ${
                isListening
                  ? "bg-[#0d0d0d] text-white dark:bg-white dark:text-[#0d0d0d]"
                  : "text-[#5d5d5d] dark:text-[#b4b4b4] hover:bg-black/8 dark:hover:bg-white/10 hover:text-[#0d0d0d] dark:hover:text-white"
              }`}
              title={isListening ? "Stop dictation" : "Voice dictation"}
              aria-label={isListening ? "Stop dictation" : "Voice dictation"}>
              {isListening ? (
                <MicOff className="w-[18px] h-[18px]" />
              ) : (
                <Mic className="w-[18px] h-[18px]" />
              )}
            </button>

            {isStreaming ? (
              <button
                type="button"
                onClick={onStop}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#0d0d0d] dark:bg-white text-white dark:text-[#0d0d0d] hover:opacity-85 transition-opacity cursor-pointer"
                title="Stop generating"
                aria-label="Stop generating">
                <Square className="w-3.5 h-3.5 fill-current" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!canSend}
                className={`inline-flex items-center justify-center w-9 h-9 rounded-full transition-colors ${
                  canSend
                    ? "bg-[#0d0d0d] dark:bg-white text-white dark:text-[#0d0d0d] hover:opacity-85 cursor-pointer"
                    : "bg-[#d4d4d4] dark:bg-[#4a4a4a] text-white dark:text-[#212121] cursor-not-allowed"
                }`}
                title="Send message"
                aria-label="Send message">
                <ArrowUp className="w-[18px] h-[18px]" strokeWidth={2.25} />
              </button>
            )}
          </div>
        </div>
      </div>

      <p className="mt-2 text-center text-[11.5px] text-[#737373] dark:text-[#9b9b9b] select-none">
        myCareer can make mistakes. be careful and double check.
      </p>
    </div>
  );
};
