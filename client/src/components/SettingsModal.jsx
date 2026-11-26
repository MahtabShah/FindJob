import { useEffect, useState } from "react";
import { Download, Trash2, X } from "lucide-react";

export const SettingsModal = ({
  isOpen,
  onClose,
  theme,
  onChangeTheme,
  customInstructions,
  onChangeCustomInstructions,
  conversations,
  onClearAllChats,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);

  const handleClose = () => {
    setConfirmClear(false);
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === "Escape") {
        setConfirmClear(false);
        onClose();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(conversations, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `chatgpt-history-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="Settings">
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#2f2f2f] border border-black/10 dark:border-white/12 shadow-xl text-[#0d0d0d] dark:text-[#ececec] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-black/8 dark:border-white/10">
          <h2 className="text-base font-semibold">Settings</h2>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 rounded-lg text-[#737373] dark:text-[#9b9b9b] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            aria-label="Close settings">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Theme */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium">Theme</div>
              <div className="text-xs text-[#737373] dark:text-[#9b9b9b] mt-0.5">
                Choose how the interface looks
              </div>
            </div>
            <div className="inline-flex items-center p-1 rounded-xl bg-[#f4f4f4] dark:bg-[#212121] border border-black/8 dark:border-white/10">
              {["system", "light", "dark"].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onChangeTheme(mode)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors cursor-pointer ${
                    theme === mode
                      ? "bg-white dark:bg-[#2f2f2f] text-[#0d0d0d] dark:text-white shadow-xs"
                      : "text-[#5d5d5d] dark:text-[#9b9b9b] hover:text-[#0d0d0d] dark:hover:text-white"
                  }`}>
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-black/8 dark:border-white/10" />

          {/* Custom Instructions */}
          <div>
            <label
              htmlFor="custom-instructions"
              className="block text-sm font-medium">
              Custom instructions
            </label>
            <p className="text-xs text-[#737373] dark:text-[#9b9b9b] mt-0.5 mb-2.5">
              Optional preferences for how responses should be structured or
              phrased.
            </p>
            <textarea
              id="custom-instructions"
              rows={3}
              value={customInstructions}
              onChange={(e) => onChangeCustomInstructions(e.target.value)}
              placeholder="e.g., Keep explanations concise, prefer JavaScript examples..."
              className="w-full rounded-xl bg-[#f9f9f9] dark:bg-[#212121] border border-black/10 dark:border-white/12 px-3.5 py-2.5 text-sm text-[#0d0d0d] dark:text-[#ececec] placeholder:text-[#737373] dark:placeholder:text-[#8e8ea0] focus:outline-none focus:border-black/25 dark:focus:border-white/25"
            />
          </div>

          <div className="border-t border-black/8 dark:border-white/10" />

          {/* Data controls */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium">Export chats</div>
                <div className="text-xs text-[#737373] dark:text-[#9b9b9b]">
                  Download your conversation history as JSON
                </div>
              </div>
              <button
                type="button"
                onClick={handleExport}
                disabled={conversations.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border border-black/12 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/8 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer">
                <Download className="w-3.5 h-3.5" />
                <span>Export</span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 pt-1">
              <div>
                <div className="text-sm font-medium">Delete all chats</div>
                <div className="text-xs text-[#737373] dark:text-[#9b9b9b]">
                  Clear all saved conversations from this browser
                </div>
              </div>

              {confirmClear ? (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="px-3 py-1.5 rounded-xl text-xs font-medium border border-black/12 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/8 cursor-pointer">
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClearAllChats();
                      setConfirmClear(false);
                    }}
                    className="px-3 py-1.5 rounded-xl text-xs font-medium bg-[#b91c1c] text-white hover:bg-[#991b1b] cursor-pointer">
                    Confirm
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  disabled={conversations.length === 0}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium text-[#b91c1c] dark:text-[#f87171] border border-[#b91c1c]/25 dark:border-[#f87171]/25 hover:bg-[#b91c1c]/8 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer">
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete all</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
