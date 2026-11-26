import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowDown,
  Briefcase,
  Building2,
  Check,
  Copy,
  ExternalLink,
  FileText,
  MapPin,
  Pencil,
  RotateCcw,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  TrendingUp,
  Volume2,
  VolumeX,
} from "lucide-react";
import { MarkdownRenderer } from "./MarkdownRenderer.jsx";

export const MessageList = ({
  messages,
  isStreaming,
  onRegenerate,
  onEditUserMessage,
  onFeedback,
}) => {
  const containerRef = useRef(null);
  const bottomRef = useRef(null);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [speakingId, setSpeakingId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState("");

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (distanceFromBottom < 140) {
      bottomRef.current?.scrollIntoView({
        behavior: isStreaming ? "auto" : "smooth",
      });
    }
  }, [messages, isStreaming]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleScroll = () => {
    const el = containerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollButton(distanceFromBottom > 180);
  };

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleCopy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleSpeakToggle = (id, text) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }

    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  };

  const beginEdit = (msg) => {
    setEditingId(msg.id);
    setEditDraft(msg.content);
  };

  const submitEdit = (id) => {
    const trimmed = editDraft.trim();
    if (!trimmed) return;
    setEditingId(null);
    onEditUserMessage(id, trimmed);
  };

  return (
    <div className="relative flex-1 min-h-0">
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="h-full overflow-y-auto px-4 pt-4 pb-8">
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.map((msg, index) => {
            const isLast = index === messages.length - 1;
            const isAssistantStreaming =
              msg.role === "assistant" && isStreaming && isLast;

            if (msg.role === "user") {
              const isEditing = editingId === msg.id;

              return (
                <div key={msg.id} className="group flex flex-col items-end">
                  {isEditing ? (
                    <div className="w-full max-w-2xl rounded-2xl bg-[#f4f4f4] dark:bg-[#2f2f2f] border border-black/10 dark:border-white/10 p-3.5">
                      <textarea
                        value={editDraft}
                        onChange={(e) => setEditDraft(e.target.value)}
                        rows={3}
                        className="w-full resize-y bg-transparent text-[15px] leading-relaxed text-[#0d0d0d] dark:text-[#ececec] focus:outline-none"
                        aria-label="Edit message"
                      />
                      <div className="flex items-center justify-end gap-2 mt-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-3.5 py-1.5 rounded-full text-xs font-medium text-[#5d5d5d] dark:text-[#b4b4b4] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer">
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => submitEdit(msg.id)}
                          className="px-3.5 py-1.5 rounded-full text-xs font-medium bg-[#0d0d0d] dark:bg-white text-white dark:text-[#0d0d0d] hover:opacity-85 cursor-pointer">
                          Send
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      {msg.attachments && msg.attachments.length > 0 && (
                        <div className="flex flex-wrap justify-end gap-2 mb-2 max-w-[85%] sm:max-w-[72%]">
                          {msg.attachments.map((att) =>
                            att.kind === "image" ? (
                              <img
                                key={att.id}
                                src={att.data}
                                alt={att.name}
                                referrerPolicy="no-referrer"
                                className="max-h-56 rounded-2xl border border-black/10 dark:border-white/10 object-cover"
                              />
                            ) : (
                              <div
                                key={att.id}
                                className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f4f4f4] dark:bg-[#2f2f2f] border border-black/8 dark:border-white/10 text-xs">
                                <FileText className="w-4 h-4 text-[#5d5d5d] dark:text-[#b4b4b4]" />
                                <span className="truncate max-w-[180px]">
                                  {att.name}
                                </span>
                                {att.kind === "pdf" && (
                                  <span className="px-1.5 py-0.5 rounded bg-black/8 dark:bg-white/12 text-[10px] font-semibold uppercase">
                                    PDF
                                  </span>
                                )}
                              </div>
                            ),
                          )}
                        </div>
                      )}

                      {msg.content && (
                        <div className="max-w-[85%] sm:max-w-[72%] rounded-3xl px-5 py-3 bg-[#f4f4f4] dark:bg-[#2f2f2f] text-[15.5px] leading-[1.6] text-[#0d0d0d] dark:text-[#ececec] whitespace-pre-wrap break-words">
                          {msg.content}
                        </div>
                      )}

                      <div className="flex items-center gap-1 mt-1.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => handleCopy(msg.id, msg.content)}
                          className="p-1.5 rounded-lg text-[#737373] dark:text-[#9b9b9b] hover:bg-black/5 dark:hover:bg-white/8 hover:text-[#0d0d0d] dark:hover:text-white transition-colors cursor-pointer"
                          title="Copy message"
                          aria-label="Copy message">
                          {copiedId === msg.id ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                        {!isStreaming && (
                          <button
                            type="button"
                            onClick={() => beginEdit(msg)}
                            className="p-1.5 rounded-lg text-[#737373] dark:text-[#9b9b9b] hover:bg-black/5 dark:hover:bg-white/8 hover:text-[#0d0d0d] dark:hover:text-white transition-colors cursor-pointer"
                            title="Edit message"
                            aria-label="Edit message">
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            }

            return (
              <div
                key={msg.id}
                className="group flex items-start gap-3.5 sm:gap-4">
                <div className="flex-1 min-w-0">
                  {msg.error ? (
                    <div className="rounded-2xl border border-[#dc2626]/30 bg-[#fef2f2] dark:bg-[#3b1c1c]/40 px-4 py-3 text-sm text-[#991b1b] dark:text-[#fca5a5]">
                      <div className="flex items-start gap-2.5">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <p className="font-medium">
                            Unable to generate response
                          </p>
                          <p className="mt-1 text-xs opacity-90">{msg.error}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRegenerate(msg.id)}
                        className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0d0d0d] dark:bg-white text-white dark:text-[#0d0d0d] text-xs font-medium hover:opacity-85 cursor-pointer">
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Try again</span>
                      </button>
                    </div>
                  ) : msg.content.length === 0 && isAssistantStreaming ? (
                    <div className="py-2 flex items-center gap-1.5 text-sm text-[#737373] dark:text-[#9b9b9b]">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#0d0d0d] dark:bg-[#ececec] animate-pulse" />
                      <span>Thinking...</span>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {Array.isArray(msg.blocks) && msg.blocks.length > 0 ? (
                        msg.blocks.map((block, bIdx) => {
                          if (block.type === "text" && block.text) {
                            return (
                              <MarkdownRenderer
                                key={`text-${bIdx}`}
                                content={block.text}
                              />
                            );
                          }

                          if (
                            block.type === "skills" &&
                            Array.isArray(block.skills) &&
                            block.skills.length > 0
                          ) {
                            return (
                              <div
                                key={`skills-${bIdx}`}
                                className="rounded-2xl border border-black/10 dark:border-white/10 bg-[#f9f9f9] dark:bg-[#262626] p-4">
                                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#5d5d5d] dark:text-[#b4b4b4] mb-3">
                                  <Sparkles className="w-3.5 h-3.5" />
                                  <span>Key Skills</span>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  {block.skills.map((skill, sIdx) => (
                                    <span
                                      key={sIdx}
                                      className="px-3 py-1 rounded-full text-xs font-medium bg-white dark:bg-[#2f2f2f] border border-black/10 dark:border-white/12 text-[#0d0d0d] dark:text-[#ececec]">
                                      {skill}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            );
                          }

                          if (
                            block.type === "marketInsights" &&
                            Array.isArray(block.marketInsights) &&
                            block.marketInsights.length > 0
                          ) {
                            return (
                              <div
                                key={`insights-${bIdx}`}
                                className="space-y-2.5">
                                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#5d5d5d] dark:text-[#b4b4b4]">
                                  <TrendingUp className="w-3.5 h-3.5" />
                                  <span>Market Insights</span>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  {block.marketInsights.map((insight, iIdx) => (
                                    <div
                                      key={iIdx}
                                      className="rounded-2xl border border-black/10 dark:border-white/10 bg-[#f9f9f9] dark:bg-[#262626] p-4">
                                      <h4 className="text-sm font-semibold text-[#0d0d0d] dark:text-white mb-1.5">
                                        {insight.title}
                                      </h4>
                                      <p className="text-[13.5px] leading-relaxed text-[#424242] dark:text-[#c7c7c7]">
                                        {insight.summary}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          }

                          if (
                            block.type === "jobs" &&
                            Array.isArray(block.jobs) &&
                            block.jobs.length > 0
                          ) {
                            return (
                              <div key={`jobs-${bIdx}`} className="space-y-2.5">
                                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#5d5d5d] dark:text-[#b4b4b4]">
                                  <Briefcase className="w-3.5 h-3.5" />
                                  <span>Job Opportunities</span>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  {block.jobs.map((job, jIdx) => (
                                    <div
                                      key={jIdx}
                                      className="flex flex-col justify-between rounded-2xl border border-black/10 dark:border-white/12 bg-white dark:bg-[#262626] p-4 shadow-xs hover:border-black/25 dark:hover:border-white/25 transition-colors">
                                      <div>
                                        <h4 className="text-[15px] font-semibold leading-snug text-[#0d0d0d] dark:text-white">
                                          {job.role}
                                        </h4>
                                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5d5d5d] dark:text-[#b4b4b4]">
                                          <span className="inline-flex items-center gap-1">
                                            <Building2 className="w-3.5 h-3.5 shrink-0" />
                                            <span>{job.company}</span>
                                          </span>
                                          {job.location && (
                                            <span className="inline-flex items-center gap-1">
                                              <MapPin className="w-3.5 h-3.5 shrink-0" />
                                              <span>{job.location}</span>
                                            </span>
                                          )}
                                        </div>

                                        {Array.isArray(job.skills) &&
                                          job.skills.length > 0 && (
                                            <div className="mt-3 flex flex-wrap gap-1.5">
                                              {job.skills.map(
                                                (skill, skIdx) => (
                                                  <span
                                                    key={skIdx}
                                                    className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#f4f4f4] dark:bg-[#333333] text-[#424242] dark:text-[#d4d4d4]">
                                                    {skill}
                                                  </span>
                                                ),
                                              )}
                                            </div>
                                          )}
                                      </div>

                                      {job.applyLink && (
                                        <div className="mt-4 pt-3 border-t border-black/8 dark:border-white/8">
                                          <a
                                            href={job.applyLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center justify-center gap-1.5 w-full px-3.5 py-2 rounded-xl text-xs font-medium bg-[#0d0d0d] dark:bg-white text-white dark:text-[#0d0d0d] hover:opacity-85 transition-opacity">
                                            <span>Apply Now</span>
                                            <ExternalLink className="w-3.5 h-3.5" />
                                          </a>
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          }

                          return null;
                        })
                      ) : (
                        <MarkdownRenderer content={msg.content} />
                      )}
                      {isAssistantStreaming && (
                        <span
                          className="inline-block w-2 h-4 ml-1 align-middle bg-[#0d0d0d] dark:bg-[#ececec] animate-pulse"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  )}

                  {!isAssistantStreaming &&
                    !msg.error &&
                    msg.content.length > 0 && (
                      <div className="flex items-center gap-1 mt-2 text-[#737373] dark:text-[#9b9b9b]">
                        <button
                          type="button"
                          onClick={() => handleCopy(msg.id, msg.content)}
                          className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/8 hover:text-[#0d0d0d] dark:hover:text-white transition-colors cursor-pointer"
                          title="Copy"
                          aria-label="Copy response">
                          {copiedId === msg.id ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSpeakToggle(msg.id, msg.content)}
                          className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/8 hover:text-[#0d0d0d] dark:hover:text-white transition-colors cursor-pointer"
                          title={
                            speakingId === msg.id
                              ? "Stop reading"
                              : "Read aloud"
                          }
                          aria-label={
                            speakingId === msg.id
                              ? "Stop reading"
                              : "Read aloud"
                          }>
                          {speakingId === msg.id ? (
                            <VolumeX className="w-4 h-4" />
                          ) : (
                            <Volume2 className="w-4 h-4" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onFeedback(
                              msg.id,
                              msg.feedback === "up" ? null : "up",
                            )
                          }
                          className={`p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/8 transition-colors cursor-pointer ${
                            msg.feedback === "up"
                              ? "text-[#0d0d0d] dark:text-white"
                              : "hover:text-[#0d0d0d] dark:hover:text-white"
                          }`}
                          title="Good response"
                          aria-label="Good response"
                          aria-pressed={msg.feedback === "up"}>
                          <ThumbsUp className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onFeedback(
                              msg.id,
                              msg.feedback === "down" ? null : "down",
                            )
                          }
                          className={`p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/8 transition-colors cursor-pointer ${
                            msg.feedback === "down"
                              ? "text-[#0d0d0d] dark:text-white"
                              : "hover:text-[#0d0d0d] dark:hover:text-white"
                          }`}
                          title="Bad response"
                          aria-label="Bad response"
                          aria-pressed={msg.feedback === "down"}>
                          <ThumbsDown className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onRegenerate(msg.id)}
                          className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/8 hover:text-[#0d0d0d] dark:hover:text-white transition-colors cursor-pointer"
                          title="Regenerate"
                          aria-label="Regenerate response">
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>
      </div>

      {showScrollButton && (
        <button
          type="button"
          onClick={scrollToBottom}
          className="absolute bottom-4 left-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-white dark:bg-[#2f2f2f] border border-black/12 dark:border-white/15 shadow-md flex items-center justify-center text-[#0d0d0d] dark:text-[#ececec] hover:bg-[#f4f4f4] dark:hover:bg-[#3a3a3a] transition-colors cursor-pointer"
          aria-label="Scroll to bottom">
          <ArrowDown className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
