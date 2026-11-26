import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  MoreHorizontal,
  PanelLeftClose,
  Pencil,
  Pin,
  PinOff,
  Search,
  Settings,
  SquarePen,
  Trash2,
  X,
} from "lucide-react";
import { ChatLogo } from "./ChatLogo.jsx";

function getDateBucket(timestamp) {
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  ).getTime();
  const startOfYesterday = startOfToday - 86400000;
  const sevenDaysAgo = startOfToday - 7 * 86400000;

  if (timestamp >= startOfToday) return "Today";
  if (timestamp >= startOfYesterday) return "Yesterday";
  if (timestamp >= sevenDaysAgo) return "Previous 7 Days";
  return "Older";
}

export const Sidebar = ({
  conversations,
  activeId,
  isOpenDesktop,
  isOpenMobile,
  onCloseMobile,
  onToggleDesktop,
  onSelectConversation,
  onNewChat,
  onRenameConversation,
  onDeleteConversation,
  onTogglePinConversation,
  onOpenSearch,
  onOpenSettings,
}) => {
  const [menuOpenId, setMenuOpenId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState("");
  const editInputRef = useRef(null);

  useEffect(() => {
    if (editingId && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [editingId]);

  useEffect(() => {
    const handleOutsideClick = () => setMenuOpenId(null);
    if (menuOpenId) {
      window.addEventListener("click", handleOutsideClick);
      return () => window.removeEventListener("click", handleOutsideClick);
    }
  }, [menuOpenId]);

  const startRename = (conv) => {
    setEditingId(conv.id);
    setEditValue(conv.title);
    setMenuOpenId(null);
  };

  const commitRename = () => {
    if (editingId && editValue.trim()) {
      onRenameConversation(editingId, editValue.trim());
    }
    setEditingId(null);
  };

  const pinnedConversations = conversations.filter((c) => c.pinned);
  const unpinnedConversations = conversations.filter((c) => !c.pinned);

  const buckets = [];
  if (pinnedConversations.length > 0) {
    buckets.push({ label: "Pinned", items: pinnedConversations });
  }

  const bucketOrder = ["Today", "Yesterday", "Previous 7 Days", "Older"];

  for (const label of bucketOrder) {
    const items = unpinnedConversations.filter(
      (c) => getDateBucket(c.updatedAt) === label,
    );
    if (items.length > 0) {
      buckets.push({ label, items });
    }
  }

  const renderSidebarBody = (isMobile) => (
    <div className="flex flex-col h-full bg-[#f9f9f9] dark:bg-[#171717] text-[#0d0d0d] dark:text-[#ececec] border-r border-black/8 dark:border-white/8 select-none">
      {/* Top Action Row */}
      <div className="flex items-center justify-between px-3 h-14 shrink-0">
        <button
          type="button"
          onClick={isMobile ? onCloseMobile : onToggleDesktop}
          className="inline-flex items-center justify-center w-10 h-10 rounded-[50px] text-[#5d5d5d] dark:text-[#b4b4b4] hover:bg-black/6 dark:hover:bg-white/8 hover:text-[#0d0d0d] dark:hover:text-white transition-colors cursor-pointer"
          title={isMobile ? "Close sidebar" : "Collapse sidebar"}
          aria-label={isMobile ? "Close sidebar" : "Collapse sidebar"}>
          <PanelLeftClose className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              onOpenSearch();
              if (isMobile) onCloseMobile();
            }}
            className="inline-flex items-center justify-center w-10 h-10 rounded-[50px] text-[#5d5d5d] dark:text-[#b4b4b4] hover:bg-black/6 dark:hover:bg-white/8 hover:text-[#0d0d0d] dark:hover:text-white transition-colors cursor-pointer"
            title="Search chats (Ctrl+K)"
            aria-label="Search chats">
            <Search className="w-[18px] h-[18px]" />
          </button>

          <button
            type="button"
            onClick={() => {
              onNewChat();
              if (isMobile) onCloseMobile();
            }}
            className="inline-flex items-center justify-center w-10 h-10 rounded-[50px] text-[#5d5d5d] dark:text-[#b4b4b4] hover:bg-black/6 dark:hover:bg-white/8 hover:text-[#0d0d0d] dark:hover:text-white transition-colors cursor-pointer"
            title="New chat"
            aria-label="New chat">
            <SquarePen className="w-[18px] h-[18px]" />
          </button>
        </div>
      </div>

      {/* Primary New Chat shortcut */}
      <div className="px-2.5 pb-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            if (isMobile) onCloseMobile();
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-[#0d0d0d] dark:text-[#ececec] hover:bg-black/6 dark:hover:bg-white/8 transition-colors cursor-pointer">
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full shrink-0">
            <ChatLogo className="w-3.5 h-3.5" />
          </span>
          <span className="truncate">New chat</span>
        </button>
      </div>

      {/* Conversation History List */}
      <nav
        aria-label="Chat history"
        className="flex-1 overflow-y-auto px-2.5 py-1 space-y-5">
        {buckets.length === 0 ? (
          <div className="px-3 py-6 text-xs text-[#737373] dark:text-[#8e8ea0]">
            Your conversations will appear here.
          </div>
        ) : (
          buckets.map((bucket) => (
            <div key={bucket.label}>
              <div className="px-2.5 pb-2 text-[11.5px] font-medium text-[#737373] dark:text-[#8e8ea0]">
                {bucket.label}
              </div>
              <ul className="space-y-0.5">
                {bucket.items.map((conv) => {
                  const isActive = conv.id === activeId;
                  const isEditing = editingId === conv.id;
                  const isMenuOpen = menuOpenId === conv.id;

                  return (
                    <li key={conv.id} className="relative group">
                      {isEditing ? (
                        <div className="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-black/6 dark:bg-white/10">
                          <input
                            ref={editInputRef}
                            type="text"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            onBlur={commitRename}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") commitRename();
                              if (e.key === "Escape") setEditingId(null);
                            }}
                            className="w-full bg-transparent text-sm text-[#0d0d0d] dark:text-white focus:outline-none"
                            aria-label="Rename chat"
                          />
                          <button
                            type="button"
                            onClick={commitRename}
                            className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
                            aria-label="Save title">
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div
                          className={`flex items-center justify-between rounded-lg transition-colors ${
                            isActive
                              ? "bg-[#ececec] dark:bg-[#2a2a2a] text-[#0d0d0d] dark:text-white"
                              : "hover:bg-black/5 dark:hover:bg-white/6 text-[#2f2f2f] dark:text-[#d4d4d4]"
                          }`}>
                          <button
                            type="button"
                            onClick={() => {
                              onSelectConversation(conv.id);
                              if (isMobile) onCloseMobile();
                            }}
                            className="flex-1 min-w-0 text-left px-2.5 py-2 text-[13.5px] truncate cursor-pointer"
                            title={conv.title}>
                            {conv.title}
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setMenuOpenId(isMenuOpen ? null : conv.id);
                            }}
                            className={`mr-1 p-1.5 rounded-md text-[#5d5d5d] dark:text-[#9b9b9b] hover:text-[#0d0d0d] dark:hover:text-white transition-opacity cursor-pointer ${
                              isActive || isMenuOpen
                                ? "opacity-100"
                                : "opacity-100 md:opacity-0 md:group-hover:opacity-100"
                            }`}
                            aria-label={`Options for ${conv.title}`}>
                            <MoreHorizontal className="w-4 h-4" />
                          </button>
                        </div>
                      )}

                      {isMenuOpen && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute right-1 top-9 z-30 w-40 rounded-xl bg-white dark:bg-[#2f2f2f] border border-black/10 dark:border-white/12 shadow-lg py-1 text-sm">
                          <button
                            type="button"
                            onClick={() => startRename(conv)}
                            className="w-full flex items-center gap-2.5 px-3 py-2 text-left text-[#0d0d0d] dark:text-[#ececec] hover:bg-black/5 dark:hover:bg-white/8 cursor-pointer">
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Rename</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onTogglePinConversation(conv.id);
                              setMenuOpenId(null);
                            }}
                            className="w-full flex items-center gap-2.5 px-3 py-2 text-left text-[#0d0d0d] dark:text-[#ececec] hover:bg-black/5 dark:hover:bg-white/8 cursor-pointer">
                            {conv.pinned ? (
                              <>
                                <PinOff className="w-3.5 h-3.5" />
                                <span>Unpin</span>
                              </>
                            ) : (
                              <>
                                <Pin className="w-3.5 h-3.5" />
                                <span>Pin chat</span>
                              </>
                            )}
                          </button>
                          <div className="my-1 border-t border-black/8 dark:border-white/10" />
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteConversation(conv.id);
                              setMenuOpenId(null);
                            }}
                            className="w-full flex items-center gap-2.5 px-3 py-2 text-left text-[#b91c1c] dark:text-[#f87171] hover:bg-black/5 dark:hover:bg-white/8 cursor-pointer">
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        )}
      </nav>

      {/* Bottom Settings / Profile Bar */}
      <div className="p-2.5 border-t border-black/8 dark:border-white/8 shrink-0">
        <button
          type="button"
          onClick={() => {
            onOpenSettings();
            if (isMobile) onCloseMobile();
          }}
          className="w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg hover:bg-black/6 dark:hover:bg-white/8 transition-colors cursor-pointer">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#0d0d0d] dark:bg-[#ececec] text-white dark:text-[#0d0d0d] text-xs font-semibold shrink-0">
              U
            </span>
            <span className="text-sm font-medium truncate">Workspace</span>
          </div>
          <Settings className="w-4 h-4 text-[#5d5d5d] dark:text-[#9b9b9b] shrink-0" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden md:block shrink-0 h-full transition-[width] duration-200 ease-out overflow-hidden ${
          isOpenDesktop ? "w-[260px]" : "w-0"
        }`}>
        <div className="w-[260px] h-full">{renderSidebarBody(false)}</div>
      </aside>

      {isOpenMobile && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/45 transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[280px] max-w-[82vw] h-full shadow-xl">
            {renderSidebarBody(true)}
          </aside>
        </div>
      )}
    </>
  );
};
