import React from "react";
import { STARTER_PROMPTS } from "../constants/models.js";
import { ChatLogo } from "./ChatLogo.jsx";
import { Composer } from "./Composer.jsx";

export const EmptyState = ({
  isTemporaryChat,
  inputValue,
  onInputChange,
  onSend,
  onStop,
  isStreaming,
  reasonMode,
  onToggleReasonMode,
  onSelectStarter,
}) => {
  return (
    <div className="flex-1 flex flex-col justify-between md:justify-center items-center px-4 pb-3 pt-6 overflow-y-auto">
      <div className="w-full max-w-3xl flex-1 md:flex-initial flex flex-col items-center justify-center text-center">
        {isTemporaryChat ? (
          <>
            <div className="w-11 h-11 rounded-full border border-black/12 dark:border-white/15 flex items-center justify-center mb-4 text-[#0d0d0d] dark:text-[#ececec]">
              <ChatLogo className="w-6 h-6" />
            </div>
            <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-[#0d0d0d] dark:text-[#ececec] text-balance">
              Temporary Chat
            </h1>
            <p className="mt-2 max-w-md text-sm text-[#5d5d5d] dark:text-[#9b9b9b]">
              This chat will not appear in your history or be saved in browser
              storage.
            </p>
          </>
        ) : (
          <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-[#0d0d0d] dark:text-[#ececec] text-balance mb-6">
            What can I help with?
          </h1>
        )}

        {/* Desktop centered composer */}
        <div className="hidden md:block w-full mt-2">
          <Composer
            value={inputValue}
            onChange={onInputChange}
            onSend={onSend}
            onStop={onStop}
            isStreaming={isStreaming}
            reasonMode={reasonMode}
            onToggleReasonMode={onToggleReasonMode}
            autoFocus
          />
        </div>

        {/* Starter prompt buttons */}
        {!isTemporaryChat && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 max-w-2xl">
            {STARTER_PROMPTS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectStarter(item.prompt)}
                className="px-4 py-2 rounded-full text-xs sm:text-[13px] font-medium text-[#5d5d5d] dark:text-[#b4b4b4] bg-transparent border border-black/12 dark:border-white/12 hover:bg-[#f4f4f4] dark:hover:bg-[#2f2f2f] hover:text-[#0d0d0d] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer">
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Mobile bottom-pinned composer */}
      <div className="md:hidden w-full pt-3 shrink-0">
        <Composer
          value={inputValue}
          onChange={onInputChange}
          onSend={onSend}
          onStop={onStop}
          isStreaming={isStreaming}
          reasonMode={reasonMode}
          onToggleReasonMode={onToggleReasonMode}
        />
      </div>
    </div>
  );
};
