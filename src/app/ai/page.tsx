"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Send, Wand2, Layout, Sliders } from "lucide-react";

type Message = {
  role: "user" | "ai";
  content: string;
};

export default function AiPage() {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeTab, setActiveTab] = useState<"content" | "style" | "layout">(
    "content"
  );
  const [previewHTML, setPreviewHTML] = useState(""); // Live Preview

  // ==========================
  // Handle Send Function
  // ==========================
  const handleSend = async () => {
    if (!prompt.trim()) return;

    const userPrompt = prompt;
    setPrompt("");

    // 1️⃣ Update messages with user prompt + placeholder AI response
    setMessages((prev) => [
      ...prev,
      { role: "user", content: userPrompt },
      { role: "ai", content: "Generating website..." },
    ]);

    try {
      // 2️⃣ Call AI generation backend API
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: userPrompt }),
      });

      const data = await res.json();

      // 3️⃣ Update messages with actual AI response
      setMessages((prev) =>
        prev.map((msg) =>
          msg.role === "ai" && msg.content === "Generating website..."
            ? { ...msg, content: "Website generated successfully ✅" }
            : msg
        )
      );

      // 4️⃣ Update Live Preview safely (fallback if AI returns empty HTML)
      if (data.aiHTML && data.aiHTML.trim() !== "") {
        setPreviewHTML(data.aiHTML);
      } else {
        setPreviewHTML(`
          <html>
            <body style="font-family:Arial;padding:40px">
              <h1>No HTML returned</h1>
              <p>AI did not generate HTML</p>
            </body>
          </html>
        `);
      }

      // 5️⃣ Save prompt + ai_html to DB (safe fallback)
      await fetch("/api/project/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: userPrompt,
          ai_html: data.aiHTML || "<p>Fallback HTML</p>",
        }),
      });
    } catch (err: any) {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.role === "ai" && msg.content === "Generating website..."
            ? { ...msg, content: `Error: ${err.message}` }
            : msg
        )
      );

      // fallback Live Preview on network/backend error
      setPreviewHTML(`
        <html>
          <body style="font-family:Arial;padding:40px">
            <h1>Error generating HTML</h1>
            <p>${err.message}</p>
          </body>
        </html>
      `);
    }
  };

  // ==========================
  // JSX
  // ==========================
  return (
    <div className="h-screen w-full flex bg-background text-foreground">

      {/* LEFT — AI CHAT */}
      <div className="w-65 border-r border-border flex flex-col">

        {/* Header */}
        <div className="p-3 border-b border-border">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <Wand2 className="w-4 h-4 text-primary" />
            AI Chat
          </h2>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <Card
                className={`max-w-[260px] break-words p-2 text-xs leading-relaxed ${
                  msg.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted"
                }`}
              >
                {msg.content}
              </Card>
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="p-3 border-t border-border flex gap-2">
          <Input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe change..."
            className="text-xs"
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
          />
          <Button size="icon" onClick={handleSend}>
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* CENTER — LIVE PREVIEW */}
      <div className="flex-1 flex flex-col">
        <div className="p-3 border-b border-border flex items-center justify-between">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <Layout className="w-4 h-4" />
            Live Preview
          </h2>
          <Button size="sm" variant="secondary">
            Edit Manually
          </Button>
        </div>

        <div className="flex-1 bg-muted/40 flex items-center justify-center">
          <div className="w-full h-full p-2 overflow-auto">
            <div
              dangerouslySetInnerHTML={{ __html: previewHTML }}
              className="w-full h-full"
            />
          </div>
        </div>
      </div>

      {/* RIGHT — ELEMENT SETTINGS */}
      <div className="w-[320px] border-l border-border flex flex-col bg-background">

        {/* Header */}
        <div className="p-3 border-b border-border">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <Sliders className="w-4 h-4 text-primary" />
            Element Settings
          </h2>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border text-xs">
          <button
            onClick={() => setActiveTab("content")}
            className={`flex-1 py-2 font-medium ${
              activeTab === "content"
                ? "border-b-2 border-primary"
                : "text-muted-foreground"
            }`}
          >
            Content
          </button>
          <button
            onClick={() => setActiveTab("style")}
            className={`flex-1 py-2 font-medium ${
              activeTab === "style"
                ? "border-b-2 border-primary"
                : "text-muted-foreground"
            }`}
          >
            Style
          </button>
          <button
            onClick={() => setActiveTab("layout")}
            className={`flex-1 py-2 font-medium ${
              activeTab === "layout"
                ? "border-b-2 border-primary"
                : "text-muted-foreground"
            }`}
          >
            Layout
          </button>
        </div>

        {/* Panel Body */}
        <div className="flex-1 overflow-y-auto p-3 text-xs space-y-4">

          {/* Selected */}
          <div>
            <p className="text-muted-foreground mb-1">Selected Element</p>
            <div className="border rounded px-2 py-1 font-medium">
              Hero Section
            </div>
          </div>

          {activeTab === "content" && (
            <div className="space-y-3">
              <div>
                <label className="block mb-1 text-muted-foreground">
                  Heading
                </label>
                <Input className="text-xs" placeholder="Build with AI" />
              </div>
              <div>
                <label className="block mb-1 text-muted-foreground">
                  Description
                </label>
                <textarea
                  rows={2}
                  className="w-full border rounded px-2 py-1 bg-background resize-none"
                />
              </div>
              <div>
                <label className="block mb-1 text-muted-foreground">
                  Button Text
                </label>
                <Input className="text-xs" placeholder="Get Started" />
              </div>
            </div>
          )}

          {activeTab === "style" && (
            <div className="grid grid-cols-2 gap-2">
              <Button size="sm" variant="outline">Text Color</Button>
              <Button size="sm" variant="outline">Background</Button>
              <Button size="sm" variant="outline">Font Size</Button>
              <Button size="sm" variant="outline">Border</Button>
            </div>
          )}

          {activeTab === "layout" && (
            <div className="grid grid-cols-2 gap-2">
              <Button size="sm" variant="outline">Padding</Button>
              <Button size="sm" variant="outline">Margin</Button>
              <Button size="sm" variant="outline">Width</Button>
              <Button size="sm" variant="outline">Height</Button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
