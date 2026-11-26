import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Composer } from "./components/Composer.jsx";
import { EmptyState } from "./components/EmptyState.jsx";
import { MessageList } from "./components/MessageList.jsx";
import { SearchModal } from "./components/SearchModal.jsx";
import { SettingsModal } from "./components/SettingsModal.jsx";
import { Sidebar } from "./components/Sidebar.jsx";
import { TopBar } from "./components/TopBar.jsx";
import { useTheme } from "./hooks/useTheme.js";

const STORAGE_CONVS_KEY = "chatgpt-clone-conversations";
const STORAGE_INSTRUCTIONS_KEY = "chatgpt-clone-instructions";
const STORAGE_MODEL_KEY = "chatgpt-clone-model";
const API = "http://localhost:3000/api";

function createId() {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function loadConversations() {
  try {
    const raw = localStorage.getItem(STORAGE_CONVS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const { theme, resolvedTheme, setTheme, toggleLightDark } = useTheme();

  const [conversations, setConversations] = useState(loadConversations);
  const [activeId, setActiveId] = useState(null);
  const [isTemporaryChat, setIsTemporaryChat] = useState(false);
  const [tempMessages, setTempMessages] = useState([]);

  const [selectedModel, setSelectedModel] = useState("CareerMAP");

  const [customInstructions, setCustomInstructions] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_INSTRUCTIONS_KEY) ?? "";
    } catch {
      return "";
    }
  });

  const [reasonMode, setReasonMode] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);

  const [isSidebarOpenDesktop, setIsSidebarOpenDesktop] = useState(true);
  const [isSidebarOpenMobile, setIsSidebarOpenMobile] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const abortControllerRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CONVS_KEY, JSON.stringify(conversations));
    } catch {
      // Ignore quota errors
    }
  }, [conversations]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MODEL_KEY, selectedModel);
    } catch {
      // Ignore storage errors
    }
  }, [selectedModel]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_INSTRUCTIONS_KEY, customInstructions);
    } catch {
      // Ignore storage errors
    }
  }, [customInstructions]);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeId) ?? null,
    [conversations, activeId],
  );

  const currentMessages = isTemporaryChat
    ? tempMessages
    : (activeConversation?.messages ?? []);

  const handleStopStreaming = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsStreaming(false);
  }, []);

  const handleNewChat = useCallback(() => {
    if (isStreaming) {
      handleStopStreaming();
    }
    setActiveId(null);
    setTempMessages([]);
    setInputValue("");
  }, [isStreaming, handleStopStreaming]);

  useEffect(() => {
    const handleGlobalKeys = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      } else if (
        (e.metaKey || e.ctrlKey) &&
        e.shiftKey &&
        e.key.toLowerCase() === "o"
      ) {
        e.preventDefault();
        handleNewChat();
      }
    };
    window.addEventListener("keydown", handleGlobalKeys);
    return () => window.removeEventListener("keydown", handleGlobalKeys);
  }, [handleNewChat]);

  const updateMessages = useCallback((targetConvId, temporary, updater) => {
    if (temporary) {
      setTempMessages(updater);
      return;
    }
    if (!targetConvId) return;
    setConversations((prev) =>
      prev.map((c) =>
        c.id === targetConvId
          ? {
              ...c,
              updatedAt: Date.now(),
              messages: updater(c.messages),
            }
          : c,
      ),
    );
  }, []);

  const fetchTitleForConversation = useCallback(async (convId, promptText) => {
    try {
      const res = await fetch(`${API}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: promptText }),
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.title && data.title.trim()) {
        setConversations((prev) =>
          prev.map((c) =>
            c.id === convId ? { ...c, title: data.title.trim() } : c,
          ),
        );
      }
    } catch {
      // Keep fallback title if title endpoint fails
    }
  }, []);

  const streamAssistantReply = useCallback(
    async (
      historyForApi,
      assistantMessageId,
      targetConvId,
      temporary,
      modelId,
    ) => {
      const controller = new AbortController();
      abortControllerRef.current = controller;
      setIsStreaming(true);

      try {
        const response = await fetch(`${API}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            modelId,
            reasonMode,
            customInstructions,
            messages: historyForApi.map((m) => ({
              role: m.role,
              content: m.content,
              attachments: m.attachments?.map((a) => ({
                name: a.name,
                mimeType: a.mimeType,
                data: a.data,
                kind: a.kind,
              })),
            })),
          }),
        });

        if (!response.ok || !response.body) {
          let errText = `Server returned status ${response.status}`;
          try {
            const errJson = await response.json();
            if (errJson.error) errText = errJson.error;
          } catch {
            // Keep default status error
          }
          throw new Error(errText);
        }

        console.log(response);
        return;

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        const { done, value } = await reader.read();

        buffer += decoder.decode(value, { stream: true });

        console.log(buffer);

        const parsed = JSON.parse(buffer);
        const texts = parsed.split(" ");

        let idx = 0;
        const insertTextInterval = setInterval(() => {
          const txt = texts[idx];
          updateMessages(targetConvId, temporary, (msgs) =>
            msgs.map((m) =>
              m.id === assistantMessageId
                ? { ...m, content: m.content + " " + txt }
                : m,
            ),
          );

          idx += 1;

          if (idx == texts.length) {
            return clearInterval(insertTextInterval);
          }
        }, 20);

        // while (true) {
        //   const { done, value } = await reader.read();
        //   if (done) break;

        //   buffer += decoder.decode(value, { stream: true });
        //   const events = buffer.split("\n\n");

        //   buffer = events.pop() ?? "";

        //   console.log(buffer);

        //   for (const event of events) {
        //     const lines = event.split("\n");
        //     for (const line of lines) {
        //       if (!line.startsWith("data: ")) continue;
        //       const payload = line.slice(6).trim();
        //       if (payload === "[DONE]") {
        //         continue;
        //       }
        //       try {
        //         const parsed = JSON.parse(payload);
        //         if (parsed.error) {
        //           throw new Error(parsed.error);
        //         }
        //         if (parsed.text) {
        //           updateMessages(targetConvId, temporary, (msgs) =>
        //             msgs.map((m) =>
        //               m.id === assistantMessageId
        //                 ? { ...m, content: m.content + parsed.text }
        //                 : m,
        //             ),
        //           );
        //         }
        //       } catch (parseErr) {
        //         if (
        //           parseErr instanceof Error &&
        //           parseErr.message !== "Unexpected end of JSON input"
        //         ) {
        //           throw parseErr;
        //         }
        //       }
        //     }
        //   }
        // }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        const message =
          err instanceof Error
            ? err.message
            : "Something went wrong while generating a reply.";
        updateMessages(targetConvId, temporary, (msgs) =>
          msgs.map((m) =>
            m.id === assistantMessageId ? { ...m, error: message } : m,
          ),
        );
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
        setIsStreaming(false);
      }
    },
    [customInstructions, reasonMode, updateMessages],
  );

  const sendMessage = useCallback(
    async (text, attachments = []) => {
      const trimmed = text.trim();
      if (!trimmed && attachments.length === 0) return;
      if (isStreaming) return;

      const userMsg = {
        id: createId(),
        role: "user",
        content: trimmed,
        createdAt: Date.now(),
        attachments: attachments.length > 0 ? attachments : undefined,
      };

      const assistantMsg = {
        id: createId(),
        role: "assistant",
        content: "",
        createdAt: Date.now(),
      };

      setInputValue("");

      if (isTemporaryChat) {
        const nextHistory = [...tempMessages, userMsg];
        setTempMessages([...nextHistory, assistantMsg]);
        await streamAssistantReply(
          nextHistory,
          assistantMsg.id,
          null,
          true,
          selectedModel,
        );
        return;
      }

      let targetConvId = activeId;
      let nextHistory = [];
      let isFirstTurn = false;

      if (!targetConvId || !activeConversation) {
        isFirstTurn = true;
        targetConvId = createId();
        const fallbackTitle = trimmed
          ? trimmed.slice(0, 44) + (trimmed.length > 44 ? "..." : "")
          : (attachments[0]?.name ?? "New chat");

        const newConv = {
          id: targetConvId,
          title: fallbackTitle,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          modelId: selectedModel,
          messages: [userMsg, assistantMsg],
        };
        nextHistory = [userMsg];
        setConversations((prev) => [newConv, ...prev]);
        setActiveId(targetConvId);
      } else {
        isFirstTurn = activeConversation.messages.length === 0;
        nextHistory = [...activeConversation.messages, userMsg];
        setConversations((prev) =>
          prev.map((c) =>
            c.id === targetConvId
              ? {
                  ...c,
                  updatedAt: Date.now(),
                  messages: [...c.messages, userMsg, assistantMsg],
                }
              : c,
          ),
        );
      }

      await streamAssistantReply(
        nextHistory,
        assistantMsg.id,
        targetConvId,
        false,
        selectedModel,
      );

      if (isFirstTurn && trimmed) {
        void fetchTitleForConversation(targetConvId, trimmed);
      }
    },
    [
      activeConversation,
      activeId,
      fetchTitleForConversation,
      isStreaming,
      isTemporaryChat,
      selectedModel,
      streamAssistantReply,
      tempMessages,
    ],
  );

  const handleRegenerate = useCallback(
    async (assistantMessageId) => {
      if (isStreaming) return;
      const idx = currentMessages.findIndex((m) => m.id === assistantMessageId);
      if (idx <= 0) return;

      const historyUpToUser = currentMessages.slice(0, idx);
      const freshAssistantId = createId();
      const freshAssistant = {
        id: freshAssistantId,
        role: "assistant",
        content: "",
        createdAt: Date.now(),
      };

      const targetConvId = isTemporaryChat ? null : activeId;
      updateMessages(targetConvId, isTemporaryChat, () => [
        ...historyUpToUser,
        freshAssistant,
      ]);

      await streamAssistantReply(
        historyUpToUser,
        freshAssistantId,
        targetConvId,
        isTemporaryChat,
        selectedModel,
      );
    },
    [
      activeId,
      currentMessages,
      isStreaming,
      isTemporaryChat,
      selectedModel,
      streamAssistantReply,
      updateMessages,
    ],
  );

  const handleEditUserMessage = useCallback(
    async (messageId, newContent) => {
      if (isStreaming) return;
      const idx = currentMessages.findIndex((m) => m.id === messageId);
      if (idx === -1) return;

      const original = currentMessages[idx];
      const updatedUserMsg = {
        ...original,
        content: newContent,
        createdAt: Date.now(),
      };
      const freshAssistantId = createId();
      const freshAssistant = {
        id: freshAssistantId,
        role: "assistant",
        content: "",
        createdAt: Date.now(),
      };

      const historyUpToEdited = [
        ...currentMessages.slice(0, idx),
        updatedUserMsg,
      ];
      const targetConvId = isTemporaryChat ? null : activeId;
      updateMessages(targetConvId, isTemporaryChat, () => [
        ...historyUpToEdited,
        freshAssistant,
      ]);

      await streamAssistantReply(
        historyUpToEdited,
        freshAssistantId,
        targetConvId,
        isTemporaryChat,
        selectedModel,
      );
    },
    [
      activeId,
      currentMessages,
      isStreaming,
      isTemporaryChat,
      selectedModel,
      streamAssistantReply,
      updateMessages,
    ],
  );

  const handleFeedback = useCallback(
    (messageId, feedback) => {
      const targetConvId = isTemporaryChat ? null : activeId;
      updateMessages(targetConvId, isTemporaryChat, (msgs) =>
        msgs.map((m) => (m.id === messageId ? { ...m, feedback } : m)),
      );
    },
    [activeId, isTemporaryChat, updateMessages],
  );

  const handleSelectConversation = useCallback(
    (id) => {
      if (isStreaming) {
        handleStopStreaming();
      }
      setIsTemporaryChat(false);
      setActiveId(id);
      const found = conversations.find((c) => c.id === id);
      if (found) {
        setSelectedModel(found.modelId);
      }
    },
    [conversations, handleStopStreaming, isStreaming],
  );

  const handleRenameConversation = useCallback((id, title) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title } : c)),
    );
  }, []);

  const handleDeleteConversation = useCallback(
    (id) => {
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeId === id) {
        setActiveId(null);
      }
    },
    [activeId],
  );

  const handleTogglePinConversation = useCallback((id) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c)),
    );
  }, []);

  const handleToggleTemporaryChat = useCallback(() => {
    if (isStreaming) {
      handleStopStreaming();
    }
    setIsTemporaryChat((prev) => {
      const next = !prev;
      setTempMessages([]);
      if (next) {
        setActiveId(null);
      }
      return next;
    });
  }, [handleStopStreaming, isStreaming]);

  const handleClearAllChats = useCallback(() => {
    if (isStreaming) {
      handleStopStreaming();
    }
    setConversations([]);
    setActiveId(null);
  }, [handleStopStreaming, isStreaming]);

  const handelTest = async () => {
    const response = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        role: "user",
        prompt: "AI job ?",
      }),
    });

    const result = await response.json();
    const jsonString = result.replace("Returning structured response: ", "");

    const data = JSON.parse(jsonString);

    console.log(data["response"]);

    // updateMessages(targetConvId, temporary, (msgs) =>
    //   msgs.map((m) =>
    //     m.id === assistantMessageId
    //       ? { ...m, content: data["response"] }
    //       : m,
    //   ),
    // );
  };

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-white dark:bg-[#212121] text-[#0d0d0d] dark:text-[#ececec]">
      <Sidebar
        conversations={conversations}
        activeId={isTemporaryChat ? null : activeId}
        isOpenDesktop={isSidebarOpenDesktop}
        isOpenMobile={isSidebarOpenMobile}
        onCloseMobile={() => setIsSidebarOpenMobile(false)}
        onToggleDesktop={() => setIsSidebarOpenDesktop((prev) => !prev)}
        onSelectConversation={handleSelectConversation}
        onNewChat={() => {
          setIsTemporaryChat(false);
          handleNewChat();
        }}
        onRenameConversation={handleRenameConversation}
        onDeleteConversation={handleDeleteConversation}
        onTogglePinConversation={handleTogglePinConversation}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <main className="flex-1 flex flex-col min-w-0 h-full">
        <TopBar
          isSidebarOpenDesktop={isSidebarOpenDesktop}
          onOpenDesktopSidebar={() => setIsSidebarOpenDesktop(true)}
          onOpenMobileSidebar={() => setIsSidebarOpenMobile(true)}
          onNewChat={() => {
            setIsTemporaryChat(false);
            handleNewChat();
          }}
          isTemporaryChat={isTemporaryChat}
          onToggleTemporaryChat={handleToggleTemporaryChat}
          resolvedTheme={resolvedTheme}
          onToggleTheme={toggleLightDark}
        />

        {currentMessages.length === 0 ? (
          <EmptyState
            isTemporaryChat={isTemporaryChat}
            inputValue={inputValue}
            onInputChange={setInputValue}
            onSend={(atts) => void sendMessage(inputValue, atts)}
            onStop={handleStopStreaming}
            isStreaming={isStreaming}
            reasonMode={reasonMode}
            onToggleReasonMode={() => setReasonMode((prev) => !prev)}
            onSelectStarter={(prompt) => void sendMessage(prompt)}
          />
        ) : (
          <>
            <MessageList
              messages={currentMessages}
              isStreaming={isStreaming}
              onRegenerate={(id) => void handleRegenerate(id)}
              onEditUserMessage={(id, nextContent) =>
                void handleEditUserMessage(id, nextContent)
              }
              onFeedback={handleFeedback}
            />

            <div className="shrink-0 px-4 pb-3 pt-1 bg-white dark:bg-[#212121]">
              {/* <Composer
                value={inputValue}
                onChange={setInputValue}
                onSend={(atts) => void sendMessage(inputValue, atts)}
                onStop={handleStopStreaming}
                isStreaming={isStreaming}
                reasonMode={reasonMode}
                onToggleReasonMode={() => setReasonMode((prev) => !prev)}
              /> */}

              <button onClick={handelTest}>CLICK ME</button>
            </div>
          </>
        )}
      </main>

      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        conversations={conversations}
        onSelectConversation={handleSelectConversation}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        theme={theme}
        onChangeTheme={setTheme}
        customInstructions={customInstructions}
        onChangeCustomInstructions={setCustomInstructions}
        conversations={conversations}
        onClearAllChats={handleClearAllChats}
      />
    </div>
  );
}
