import React, { useState } from 'react';
import api from '../api/axios';
import { Bot, Send, X, Sparkles } from 'lucide-react';

const AIChatWidget = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    { sender: 'ai', text: 'Hi! I am SmartPG Assistant. How can I help you with your room, rent, mess menu, or maintenance today?' },
  ]);
  const [loading, setLoading] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = input;
    setInput('');
    setMessages((prev) => [...prev, { sender: 'user', text: userMsg }]);

    try {
      setLoading(true);
      const res = await api.post('/ai/chat', { message: userMsg });
      setMessages((prev) => [...prev, { sender: 'ai', text: res.data.data.reply }]);
    } catch (_) {
      setMessages((prev) => [...prev, { sender: 'ai', text: 'Sorry, I am having trouble connecting to AI assistant service right now.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-20 right-5 z-50">
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 py-3 rounded-full shadow-2xl font-semibold text-sm hover:scale-105 transition-all"
        >
          <Sparkles className="w-5 h-5 text-amber-300" /> AI Assistant
        </button>
      ) : (
        <div className="w-80 md:w-96 bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col h-96 overflow-hidden">
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white flex justify-between items-center">
            <div className="flex items-center gap-2 font-bold text-sm">
              <Bot className="w-5 h-5" /> SmartPG AI Assistant
            </div>
            <button onClick={() => setOpen(false)} className="hover:opacity-75"><X className="w-5 h-5" /></button>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`max-w-[80%] p-3 rounded-2xl ${
                  m.sender === 'user'
                    ? 'ml-auto bg-indigo-600 text-white rounded-br-none'
                    : 'mr-auto bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-bl-none'
                }`}
              >
                {m.text}
              </div>
            ))}
            {loading && <p className="text-xs text-gray-400 italic">SmartPG AI is typing...</p>}
          </div>

          {/* Input Box */}
          <form onSubmit={handleSend} className="p-3 border-t border-gray-100 dark:border-gray-700 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about rent, mess, wifi..."
              className="flex-1 p-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-xs"
            />
            <button type="submit" className="p-2 bg-indigo-600 text-white rounded-xl"><Send className="w-4 h-4" /></button>
          </form>
        </div>
      )}
    </div>
  );
};

export default AIChatWidget;
