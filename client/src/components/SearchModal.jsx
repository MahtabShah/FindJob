import React, { useEffect, useMemo, useRef, useState } from "react";
import { MessageSquare, Search, X } from "lucide-react";

export const SearchModal = ({
  isOpen,
  onClose,
  conversations,
  onSelectConversation,
}) => {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return conversations.slice(0, 12);
    return conversations.filter((conv) => {
      if (conv.title.toLowerCase().includes(q)) return true;
      return conv.messages.some((m) => m.content.toLowerCase().includes(q));
    });
  }, [conversations, query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-black/50"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search chats">
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#2f2f2f] border border-black/10 dark:border-white/12 shadow-xl overflow-hidden text-[#0d0d0d] dark:text-[#ececec]">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-black/8 dark:border-white/10">
          <Search className="w-4 h-4 text-[#737373] dark:text-[#9b9b9b] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search chats..."
            className="w-full bg-transparent text-sm text-[#0d0d0d] dark:text-white placeholder:text-[#737373] dark:placeholder:text-[#9b9b9b] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#737373] dark:text-[#9b9b9b] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            aria-label="Close search">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#737373] dark:text-[#9b9b9b]">
              No matching chats found.
            </div>
          ) : (
            <ul className="space-y-0.5">
              {results.map((conv) => {
                const snippet =
                  conv.messages.find((m) =>
                    query.trim()
                      ? m.content
                          .toLowerCase()
                          .includes(query.trim().toLowerCase())
                      : true,
                  )?.content ?? "";

                return (
                  <li key={conv.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectConversation(conv.id);
                        onClose();
                      }}
                      className="w-full flex items-start gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-black/5 dark:hover:bg-white/8 transition-colors cursor-pointer">
                      <MessageSquare className="w-4 h-4 mt-0.5 text-[#737373] dark:text-[#9b9b9b] shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium truncate">
                          {conv.title}
                        </div>
                        {snippet && (
                          <div className="text-xs text-[#737373] dark:text-[#9b9b9b] truncate mt-0.5">
                            {snippet}
                          </div>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
