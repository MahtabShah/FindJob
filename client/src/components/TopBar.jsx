import React, { useEffect, useRef, useState } from "react";
import {
  Menu,
  MessageSquareDashed,
  Moon,
  PanelLeftOpen,
  SquarePen,
  Sun,
} from "lucide-react";

export const TopBar = ({
  isSidebarOpenDesktop,
  onOpenDesktopSidebar,
  onOpenMobileSidebar,
  onNewChat,
  isTemporaryChat,
  onToggleTemporaryChat,
  resolvedTheme,
  onToggleTheme,
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    if (dropdownOpen) {
      window.addEventListener("mousedown", handleClickOutside);
      return () => window.removeEventListener("mousedown", handleClickOutside);
    }
  }, [dropdownOpen]);

  return (
    <header className="h-14 shrink-0 flex items-center justify-between px-3 md:px-4 bg-white dark:bg-[#212121] text-[#0d0d0d] dark:text-[#ececec]">
      {/* Left Zone: Sidebar controls + Model Switcher */}
      <div className="flex items-center gap-1 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-[50px] text-[#5d5d5d] dark:text-[#b4b4b4] hover:bg-black/6 dark:hover:bg-white/8 transition-colors cursor-pointer"
          aria-label="Open menu">
          <PanelLeftOpen className="w-5 h-5" />
        </button>

        {!isSidebarOpenDesktop && (
          <div className="hidden md:flex items-center gap-1">
            <button
              type="button"
              onClick={onOpenDesktopSidebar}
              className="inline-flex items-center justify-center w-10 h-10 rounded-[50px] text-[#5d5d5d] dark:text-[#b4b4b4] hover:bg-black/6 dark:hover:bg-white/8 transition-colors cursor-pointer"
              title="Open sidebar"
              aria-label="Open sidebar">
              <PanelLeftOpen className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={onNewChat}
              className="inline-flex items-center justify-center w-10 h-10 rounded-[50px] text-[#5d5d5d] dark:text-[#b4b4b4] hover:bg-black/6 dark:hover:bg-white/8 transition-colors cursor-pointer"
              title="New chat"
              aria-label="New chat">
              <SquarePen className="w-[18px] h-[18px]" />
            </button>
          </div>
        )}
      </div>

      {/* Right Zone: Temporary chat & Theme quick toggle */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onToggleTemporaryChat}
          className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            isTemporaryChat
              ? "bg-[#0d0d0d] text-white dark:bg-white dark:text-[#0d0d0d]"
              : "text-[#5d5d5d] dark:text-[#b4b4b4] hover:bg-black/6 dark:hover:bg-white/8 hover:text-[#0d0d0d] dark:hover:text-white"
          }`}
          aria-pressed={isTemporaryChat}
          title={
            isTemporaryChat
              ? "Temporary chat enabled (not saved to history)"
              : "Enable temporary chat"
          }>
          <MessageSquareDashed className="w-4 h-4" />
          <span className="hidden sm:inline">Temporary</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex items-center justify-center w-9 h-9 rounded-full text-[#5d5d5d] dark:text-[#b4b4b4] hover:bg-black/6 dark:hover:bg-white/8 hover:text-[#0d0d0d] dark:hover:text-white transition-colors cursor-pointer"
          title={
            resolvedTheme === "dark"
              ? "Switch to light mode"
              : "Switch to dark mode"
          }
          aria-label={
            resolvedTheme === "dark"
              ? "Switch to light mode"
              : "Switch to dark mode"
          }>
          {resolvedTheme === "dark" ? (
            <Sun className="w-[18px] h-[18px]" />
          ) : (
            <Moon className="w-[18px] h-[18px]" />
          )}
        </button>

        <button
          type="button"
          onClick={onNewChat}
          className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full text-[#5d5d5d] dark:text-[#b4b4b4] hover:bg-black/6 dark:hover:bg-white/8 transition-colors cursor-pointer"
          title="New chat"
          aria-label="New chat">
          <SquarePen className="w-[18px] h-[18px]" />
        </button>
      </div>
    </header>
  );
};
