"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Menu, Plus, Send, MessageSquare, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";

type MessagePart = {
  type: "text";
  text: string;
};

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function ChatInterface() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [chats, setChats] = useState<string[]>(["New Chat"]);
  const [currentChatId, setCurrentChatId] = useState("1");
  const [inputValue, setInputValue] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState("");

  useEffect(() => {
    setStatus("ready");
    async function fetchChat() {
      try {
        const res = await fetch("http://localhost:8000/sessions");
        const data = await res.json();

        setChats((prev) => [...prev, ...data.sessions]);
        console.log(data);
      } catch (error) {
        console.error(error);
      }
    }

    fetchChat();
  }, []);

  useEffect(() => {
    async function getChatHistory() {
      if (currentChatId != "1") {
        const payload = { session_id: currentChatId };
        try {
          const res = await fetch(
            "http://localhost:8000/conversation_history",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify(payload),
            }
          );

          const data = await res.json();
          setMessages(data.history);
          console.log(data.history);
        } catch (error) {
          console.log(error);
        }
      }
    }

    getChatHistory();
  }, [currentChatId]);

  async function sendMessage(text: string) {
    setStatus("streaming");
    setMessages((prev) => {
      return [
        ...prev,
        {
          role: "user",
          content: text,
        },
      ];
    });
    const payload = {
      user_input: text,
      session_id:
        currentChatId === "1" ? "session_" + Date.now() : currentChatId,
    };
    try {
      const res = await fetch("http://localhost:8000/invoke_agent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.answer },
      ]);
      console.log(data);
    } catch (error) {
      console.log(error);
    } finally {
      setStatus("ready");
    }
  }

  const currentChat = chats.find((chat) => chat === currentChatId);

  // const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
  //   const file = event.target.files?.[0]
  //   if (!file || !file.name.endsWith(".pdf")) {
  //     alert("Please upload a PDF file")
  //     return
  //   }

  //   setUploading(true)
  //   const formData = new FormData()
  //   formData.append("file", file)

  //   try {
  //     const response = await fetch("/api/upload-pdf", {
  //       method: "POST",
  //       body: formData,
  //     })

  //     if (!response.ok) {
  //       throw new Error("Failed to upload PDF")
  //     }

  //     const data = await response.json()
  //     console.log("[v0] PDF uploaded successfully:", data)

  //     // Refresh documents list
  //     await fetchDocuments()

  //     alert(`PDF uploaded successfully! ${data.chunks} chunks created.`)
  //   } catch (error) {
  //     console.error("Upload error:", error)
  //     alert("Failed to upload PDF. Please try again.")
  //   } finally {
  //     setUploading(false)
  //     event.target.value = ""
  //   }
  // }

  const handleSendMessage = () => {
    if (!inputValue.trim() || status !== "ready") return;

    sendMessage(inputValue);
    setInputValue("");
  };

  const handleNewChat = () => {
    const newChat = "New Chat";
    setChats([newChat, ...chats]);
    setCurrentChatId(newChat);
    // Note: In a full implementation, you'd reset the useChat state here
  };

  // const handleDeleteChat = (chatId: string) => {
  //   const filtered = chats.filter((chat) => chat.id !== chatId);
  //   setChats(filtered);
  //   if (currentChatId === chatId && filtered.length > 0) {
  //     setCurrentChatId(filtered[0].id);
  //   }
  // };

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <aside
        className={cn(
          "flex flex-col border-r border-sidebar-border bg-sidebar transition-all duration-300",
          sidebarOpen ? "w-64" : "w-0"
        )}
      >
        {sidebarOpen && (
          <>
            <div className="flex items-center justify-between p-4 border-b border-sidebar-border">
              <h2 className="text-lg font-semibold text-sidebar-foreground">
                Chat History
              </h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleNewChat}
                className="h-8 w-8 text-sidebar-foreground hover:bg-sidebar-accent"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            <ScrollArea className="flex-1 px-2 py-2">
              {chats.map((chat, index) => (
                <div
                  key={index}
                  className={cn(
                    "group flex items-center gap-2 rounded-lg px-3 py-2 mb-1 cursor-pointer transition-colors",
                    currentChatId === chat
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent/50"
                  )}
                  onClick={() => setCurrentChatId(chat)}
                >
                  <MessageSquare className="h-4 w-4 shrink-0" />
                  <span className="flex-1 text-sm truncate">{chat}</span>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={(e) => {
                        e.stopPropagation();
                        // handleDeleteChat(chat.id);
                      }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </ScrollArea>
          </>
        )}
      </aside>
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="flex items-center gap-3 px-4 py-3 border-b border-border sticky top-0 z-50 bg-background">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="h-9 w-9"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-semibold text-foreground">
            {currentChat || "AI Assistant"}
          </h1>
        </header>

        {/* Messages */}
        <ScrollArea className="flex-1 px-4 overflow-auto">
          <div className="max-w-3xl mx-auto py-8 space-y-6">
            {messages && messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full min-h-100 text-center">
                <MessageSquare className="h-16 w-16 text-muted-foreground mb-4" />
                <h2 className="text-2xl font-semibold text-foreground mb-2">
                  Start a conversation
                </h2>
                <p className="text-muted-foreground max-w-md">
                  Ask questions about the tax reform bill 2025.
                </p>
              </div>
            ) : (
              messages
                .filter((message) => message.content)
                .map((message, index) => (
                  <div
                    key={index}
                    className={cn(
                      "flex gap-4 p-4 rounded-lg",
                      message.role === "user"
                        ? "bg-card ml-auto max-w-[80%]"
                        : "bg-secondary"
                    )}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-sm text-foreground">
                          {message.role === "user" ? "You" : "AI Assistant"}
                        </span>
                      </div>
                      <div className="text-foreground leading-relaxed whitespace-pre-wrap">
                        <span key={index}>
                          <ReactMarkdown>{message.content}</ReactMarkdown>
                        </span>
                        {/* {message.parts.map((part, index) => {
                        if (part.type === "text") {
                          return 
                        }
                        return null;
                      })} */}
                      </div>
                    </div>
                  </div>
                ))
            )}
            {status === "streaming" && (
              <div className="flex gap-4 p-4 rounded-lg bg-secondary">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-sm text-foreground">
                      AI Assistant
                    </span>
                  </div>
                  <div className="flex gap-1">
                    <span className="animate-bounce">●</span>
                    <span className="animate-bounce delay-100">●</span>
                    <span className="animate-bounce delay-200">●</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Input Area */}
        <div className="border-t border-border p-4">
          <div className="max-w-3xl mx-auto">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex gap-2"
            >
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask about your documents..."
                className="flex-1 bg-input text-foreground border-border"
                disabled={status !== "ready"}
              />
              <Button
                type="submit"
                size="icon"
                className="h-10 w-10"
                disabled={status !== "ready"}
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
