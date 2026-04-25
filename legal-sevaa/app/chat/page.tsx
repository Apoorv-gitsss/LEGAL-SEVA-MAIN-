"use client";

import { useChat } from "@ai-sdk/react";
import { TextStreamChatTransport, type UIMessage } from "ai";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  Mic,
  Paperclip,
  Plus,
  MessageSquare,
  Menu,
  X,
  FileText,
  CheckCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { validateFile, type Document } from "@/lib/schema";

// Helper: extract plain text from UIMessage parts
function getMessageText(m: UIMessage): string {
  return m.parts
    .filter((p) => p.type === "text")
    .map((p) => (p as { type: "text"; text: string }).text)
    .join("");
}

export default function ChatPage() {
  const { messages, sendMessage, status } = useChat({
    transport: new TextStreamChatTransport({ api: "/api/chat" }),
  });

  const isLoading = status === "submitted" || status === "streaming";

  // Manual input state (v3 SDK no longer provides these)
  const [inputValue, setInputValue] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Document upload state
  const [documents, setDocuments] = useState<Document[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [analysisPanel, setAnalysisPanel] = useState<Document | null>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const recentChats = [
    "Property dispute with neighbor",
    "BNS Section 302 clarification",
    "Divorce mutual consent process",
    "Startup incorporation steps",
  ];

  // ── Chat Submit ────────────────────────────────────────────────────────────
  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = inputValue.trim();
    if (!text || isLoading) return;
    setInputValue("");
    sendMessage({ text });
  }

  // ── Document Upload Handler ────────────────────────────────────────────────
  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);

    const validation = validateFile(file);
    if (!validation.valid) {
      setUploadError(validation.error!);
      return;
    }

    const docId = crypto.randomUUID();
    const pendingDoc: Document = {
      id: docId,
      filename: file.name,
      size: file.size,
      uploadedAt: new Date().toISOString(),
      analysis: "",
      status: "uploading",
    };
    setDocuments((prev) => [pendingDoc, ...prev]);

    setDocuments((prev) =>
      prev.map((d) => (d.id === docId ? { ...d, status: "analyzing" } : d))
    );

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setDocuments((prev) =>
          prev.map((d) =>
            d.id === docId
              ? { ...d, status: "error", error: data.error || "Upload failed." }
              : d
          )
        );
        setUploadError(data.error || "Upload failed.");
        return;
      }

      const readyDoc: Document = {
        ...pendingDoc,
        status: "ready",
        analysis: data.analysis,
      };

      setDocuments((prev) =>
        prev.map((d) => (d.id === docId ? readyDoc : d))
      );

      setAnalysisPanel(readyDoc);
    } catch {
      setDocuments((prev) =>
        prev.map((d) =>
          d.id === docId
            ? { ...d, status: "error", error: "Network error. Please try again." }
            : d
        )
      );
      setUploadError("Network error. Please try again.");
    }

    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function formatSize(bytes: number) {
    return bytes < 1024 * 1024
      ? `${(bytes / 1024).toFixed(1)} KB`
      : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  // ── JSX ───────────────────────────────────────────────────────────────────
  return (
    <div className="flex h-screen bg-[#0A2540] overflow-hidden text-white font-sans">
      {/* Background levitation orb */}
      <motion.div
        animate={{ y: [0, -30, 0], scale: [1, 1.1, 1] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="fixed top-1/4 right-1/3 w-[500px] h-[500px] bg-[#FF9933]/10 rounded-full blur-[150px] pointer-events-none z-0"
      />

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.txt,.doc,.docx"
        className="hidden"
        onChange={handleFileUpload}
        id="doc-upload-input"
      />

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* ── Sidebar ── */}
      <motion.div
        className={`fixed lg:static top-0 left-0 h-full w-72 bg-[#061A2E] border-r border-white/5 z-50 flex flex-col transform transition-transform duration-300 ease-in-out ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-6 flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between mb-8">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-2xl drop-shadow-md">⚖️</span>
              <span className="text-xl font-bold tracking-tight">
                Legal <span className="text-[#FF9933]">Sevaa</span>
              </span>
            </Link>
            <button
              className="lg:hidden text-white/50 hover:text-white"
              onClick={() => setSidebarOpen(false)}
            >
              <X size={24} />
            </button>
          </div>

          {/* New Chat */}
          <Button className="w-full bg-white/5 hover:bg-[#FF9933]/20 border border-white/10 hover:border-[#FF9933]/50 text-white flex items-center justify-start gap-3 rounded-xl transition-all h-12 shadow-lg mb-4">
            <Plus size={18} />
            New Chat
          </Button>

          {/* Upload Document Button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full bg-[#FF9933]/10 hover:bg-[#FF9933]/20 border border-[#FF9933]/30 hover:border-[#FF9933]/60 text-[#FF9933] flex items-center justify-start gap-3 rounded-xl transition-all h-12 px-4 mb-6 text-sm font-medium"
          >
            <Paperclip size={16} />
            Upload Legal Document
          </button>

          {/* Documents List */}
          {documents.length > 0 && (
            <div className="mb-6">
              <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-3 ml-1">
                Documents
              </h3>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {documents.map((doc) => (
                  <button
                    key={doc.id}
                    onClick={() =>
                      doc.status === "ready" ? setAnalysisPanel(doc) : null
                    }
                    className="w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-3 text-xs text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                  >
                    {doc.status === "uploading" || doc.status === "analyzing" ? (
                      <Loader2 size={14} className="text-[#FF9933] animate-spin shrink-0" />
                    ) : doc.status === "ready" ? (
                      <CheckCircle size={14} className="text-green-400 shrink-0" />
                    ) : (
                      <AlertCircle size={14} className="text-red-400 shrink-0" />
                    )}
                    <span className="truncate flex-1">{doc.filename}</span>
                    <span className="text-white/30 shrink-0">{formatSize(doc.size)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Upload Error */}
          {uploadError && (
            <div className="mb-4 px-3 py-2 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-400 flex items-start gap-2">
              <AlertCircle size={13} className="shrink-0 mt-0.5" />
              <span>{uploadError}</span>
            </div>
          )}

          {/* Recent Chats */}
          <div className="space-y-1 overflow-y-auto flex-1">
            <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-4 ml-2">
              Recent Chats
            </h3>
            {recentChats.map((chat, idx) => (
              <motion.button
                key={idx}
                whileHover={{ x: 5, backgroundColor: "rgba(255,255,255,0.05)" }}
                className="w-full text-left px-3 py-3 rounded-lg flex items-center gap-3 text-sm text-white/70 hover:text-white transition-colors"
              >
                <MessageSquare size={16} className="text-[#FF9933]" />
                <span className="truncate">{chat}</span>
              </motion.button>
            ))}
          </div>

          {/* User Profile */}
          <div className="mt-auto pt-6 border-t border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#FF9933] flex items-center justify-center font-bold text-[#0A2540]">
                U
              </div>
              <div className="text-sm font-medium">User Account</div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── Main Chat Area ── */}
      <div className="flex-1 flex flex-col relative w-full h-full z-10">
        {/* Mobile Header */}
        <div className="lg:hidden flex items-center justify-between p-4 border-b border-white/5 bg-[#0A2540]/80 backdrop-blur-md sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-white/70 hover:text-white"
          >
            <Menu size={24} />
          </button>
          <span className="font-bold">Legal Sevaa AI</span>
          <div className="w-6" />
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
          <div className="max-w-3xl mx-auto space-y-8 pb-36">
            {messages.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center text-center mt-24"
              >
                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6 ring-1 ring-white/10 shadow-[0_0_50px_rgba(255,153,51,0.15)]">
                  <span className="text-4xl">⚖️</span>
                </div>
                <h2 className="text-2xl font-semibold mb-2">
                  How can I help you with Indian Law today?
                </h2>
                <p className="text-white/50 max-w-md mb-8">
                  Ask about property disputes, criminal laws (BNS/IPC),
                  corporate compliance, or family law.
                </p>

                {/* Upload CTA */}
                <motion.div
                  whileHover={{ y: -4, scale: 1.02 }}
                  onClick={() => fileInputRef.current?.click()}
                  className="cursor-pointer bg-white/5 border border-[#FF9933]/20 hover:border-[#FF9933]/50 rounded-2xl p-5 flex items-center gap-4 w-full max-w-sm transition-all"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#FF9933]/15 flex items-center justify-center shrink-0">
                    <FileText size={22} className="text-[#FF9933]" />
                  </div>
                  <div className="text-left">
                    <div className="font-semibold text-sm">Upload a Legal Document</div>
                    <div className="text-white/50 text-xs mt-0.5">
                      PDF, TXT, DOC, DOCX · Max 10MB
                    </div>
                  </div>
                  <Paperclip size={18} className="text-white/30 ml-auto" />
                </motion.div>
              </motion.div>
            ) : (
              <AnimatePresence>
                {messages.map((m) => {
                  const text = getMessageText(m);
                  return (
                    <motion.div
                      key={m.id}
                      initial={{ opacity: 0, y: 15, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-3xl p-5 ${
                          m.role === "user"
                            ? "bg-[#FF9933] text-[#0A2540] rounded-tr-sm shadow-xl shadow-orange-500/10"
                            : "bg-white/10 border border-white/10 backdrop-blur-md rounded-tl-sm shadow-xl"
                        }`}
                      >
                        <div className="text-[15px] leading-relaxed whitespace-pre-wrap">
                          {text}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}

            {/* Loading dots */}
            {isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <div className="bg-white/10 border border-white/10 backdrop-blur-md rounded-3xl rounded-tl-sm p-5 flex items-center gap-2">
                  {[0, 0.2, 0.4].map((delay, i) => (
                    <motion.div
                      key={i}
                      animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                      transition={{ repeat: Infinity, duration: 1, delay }}
                      className="w-2 h-2 rounded-full bg-[#FF9933]"
                    />
                  ))}
                </div>
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* ── Input Bar ── */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#0A2540] via-[#0A2540]/95 to-transparent pt-10 pb-6 px-4 md:px-8 z-20">
          <div className="max-w-3xl mx-auto">
            <form onSubmit={handleFormSubmit}>
              <motion.div className="w-full relative flex items-center bg-white/5 border border-white/10 rounded-3xl shadow-2xl backdrop-blur-xl focus-within:ring-2 focus-within:ring-[#FF9933]/50 focus-within:border-transparent transition-all">
                {/* Paperclip upload button */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Upload legal document (PDF, TXT, DOC)"
                  className="pl-4 pr-2 text-white/50 hover:text-[#FF9933] transition-colors"
                >
                  <Paperclip size={20} />
                </button>

                <input
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Ask a legal question or upload a document..."
                  className="flex-1 bg-transparent border-none py-4 px-2 text-white placeholder-white/30 focus:outline-none"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleFormSubmit(e as unknown as React.FormEvent);
                    }
                  }}
                />

                <button
                  type="button"
                  className="px-2 text-white/50 hover:text-[#FF9933] transition-colors"
                >
                  <Mic size={20} />
                </button>

                <button
                  type="submit"
                  disabled={!inputValue.trim() || isLoading}
                  className="mr-2 ml-1 p-2 bg-[#FF9933] text-[#0A2540] rounded-full hover:bg-orange-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Send size={18} className="translate-x-[1px] translate-y-[1px]" />
                </button>
              </motion.div>
            </form>

            <p className="text-center text-[10px] sm:text-xs text-white/40 mt-3 font-medium">
              <span className="text-[#FF9933]">⚠️</span> This is not legal
              advice. Consult a licensed advocate for professional counsel.
            </p>
          </div>
        </div>
      </div>

      {/* ── Document Analysis Panel (slide-in) ── */}
      <AnimatePresence>
        {analysisPanel && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAnalysisPanel(null)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="fixed right-0 top-0 h-full w-full max-w-2xl bg-[#061A2E] border-l border-white/10 z-50 flex flex-col shadow-2xl"
            >
              {/* Panel Header */}
              <div className="flex items-center justify-between p-6 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FF9933]/15 flex items-center justify-center">
                    <FileText size={20} className="text-[#FF9933]" />
                  </div>
                  <div>
                    <div className="font-semibold text-sm truncate max-w-xs">
                      {analysisPanel.filename}
                    </div>
                    <div className="text-white/40 text-xs">
                      {formatSize(analysisPanel.size)} ·{" "}
                      {new Date(analysisPanel.uploadedAt).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setAnalysisPanel(null)}
                  className="text-white/50 hover:text-white transition-colors p-2 hover:bg-white/5 rounded-xl"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Panel Body */}
              <div className="flex-1 overflow-y-auto p-6">
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle size={16} className="text-green-400" />
                  <span className="text-xs font-semibold text-green-400 uppercase tracking-wide">
                    AI Legal Analysis Complete
                  </span>
                </div>
                <div className="text-white/85 leading-relaxed whitespace-pre-wrap text-sm">
                  {analysisPanel.analysis}
                </div>
              </div>

              {/* Panel Footer */}
              <div className="p-6 border-t border-white/10 flex gap-3">
                <button
                  onClick={() => setAnalysisPanel(null)}
                  className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl py-3 text-sm font-medium transition-colors"
                >
                  Close
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 bg-[#FF9933] hover:bg-orange-500 text-[#0A2540] rounded-xl py-3 text-sm font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  <Paperclip size={16} />
                  Upload Another
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
