"use client";

import { useRef, useEffect, useState } from "react";
import { useChatStore } from "@/hooks/useChatStore";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, Send, Volume2, VolumeX } from "lucide-react";
import { useSTT } from "@/hooks/useSTT";

export default function ChatInterface() {
    const { messages, addMessage, isTalking, setTalking, isLoading, setLoading } = useChatStore();
    const [input, setInput] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const [audioEnabled, setAudioEnabled] = useState(true);

    const { isListening, transcript, startListening, stopListening, setTranscript } = useSTT();

    useEffect(() => {
        if (transcript) {
            setInput(transcript);
            // We don't clear transcript immediately to allow user to see it, 
            // but we could if we wanted to auto-send.
        }
    }, [transcript]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSubmit = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if ((!input.trim() && !transcript) || isLoading) return;

        if (isListening) stopListening();

        const userText = input || transcript;
        setInput("");
        setTranscript("");
        addMessage("user", userText);
        setLoading(true);

        try {
            // Temporary mock response for Phase 1 verification
            const response = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: userText }),
            });

            const data = await response.json();

            if (data.reply) {
                addMessage("assistant", data.reply);

                // Trigger Avatar Animation
                setTalking(true);

                // Simple TTS if enabled
                if (audioEnabled) {
                    const u = new SpeechSynthesisUtterance(data.reply);
                    u.onend = () => setTalking(false);
                    window.speechSynthesis.speak(u);
                } else {
                    // Fallback timeout for animation if audio is off
                    setTimeout(() => setTalking(false), 3000);
                }
            }
        } catch (error) {
            console.error("Chat error:", error);
            addMessage("assistant", "Sorry, I encountered an error.");
            setTalking(false);
        } finally {
            setLoading(false);
        }
    };

    const toggleListening = () => {
        if (isListening) {
            stopListening();
        } else {
            startListening();
        }
    };

    return (
        <div className="absolute inset-0 pointer-events-none flex flex-col justify-end pb-10 px-4 md:px-20 z-20">
            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto mb-4 p-4 space-y-4 max-h-[60vh] mask-image-gradient pointer-events-auto scrollbar-thin">
                <AnimatePresence>
                    {messages.map((msg, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                        >
                            <div
                                className={`max-w-[80%] p-3 rounded-2xl backdrop-blur-md border ${msg.role === "user"
                                        ? "bg-blue-500/20 border-blue-400/30 text-white rounded-br-none"
                                        : "bg-white/10 border-white/20 text-gray-100 rounded-bl-none"
                                    }`}
                            >
                                {msg.content}
                            </div>
                        </motion.div>
                    ))}
                    {isLoading && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                            <div className="bg-white/10 border-white/20 p-3 rounded-2xl rounded-bl-none flex space-x-2 items-center">
                                <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce" style={{ animationDelay: "0s" }} />
                                <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }} />
                                <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce" style={{ animationDelay: "0.4s" }} />
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className={`pointer-events-auto flex items-center space-x-2 bg-black/40 backdrop-blur-xl p-2 rounded-full border border-white/10 shadow-2xl transition-colors ${isListening ? 'border-red-500/50' : ''}`}>
                <button
                    onClick={() => setAudioEnabled(!audioEnabled)}
                    className={`p-3 rounded-full transition-colors ${audioEnabled ? 'text-white hover:bg-white/10' : 'text-gray-500 hover:bg-white/5'}`}
                >
                    {audioEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
                </button>

                <input
                    type="text"
                    value={isListening ? transcript : input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                    placeholder={isListening ? "Listening..." : "Type a message..."}
                    className="flex-1 bg-transparent border-none outline-none text-white placeholder-gray-400 px-2"
                />

                <button
                    onClick={toggleListening}
                    className={`p-3 rounded-full transition-colors ${isListening ? 'text-red-500 bg-red-500/10 animate-pulse' : 'text-white/70 hover:text-white hover:bg-white/10'}`}
                >
                    <Mic size={20} />
                </button>

                <button
                    onClick={() => handleSubmit()}
                    disabled={(!input.trim() && !transcript) || isLoading}
                    className="p-3 bg-white text-black rounded-full hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    <Send size={20} />
                </button>
            </div>
        </div>
    );
}
