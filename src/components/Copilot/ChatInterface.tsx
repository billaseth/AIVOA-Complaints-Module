import React, { useState, useRef, useEffect } from 'react';
import { Bot, User, Send, Sparkles, HelpCircle, AlertCircle, ShieldCheck } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppStore';
import { addMessage } from '../../store/copilotSlice';

export const ChatInterface: React.FC = () => {
  const dispatch = useAppDispatch();
  const messages = useAppSelector((state) => state.copilot.messages);
  const complaintState = useAppSelector((state) => state.complaint);

  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if (!query) return;

    const userMsg = {
      id: `usr-${Date.now()}`,
      sender: 'user' as const,
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    dispatch(addMessage(userMsg));
    if (!textToSend) setInput('');
    setIsSending(true);

    try {
      const response = await fetch('/api/copilot-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          complaintContext: complaintState,
          chatHistory: messages,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to get Copilot response.');
      }

      dispatch(
        addMessage({
          id: `bot-${Date.now()}`,
          sender: 'assistant',
          text: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        })
      );
    } catch (err: any) {
      dispatch(
        addMessage({
          id: `err-${Date.now()}`,
          sender: 'assistant',
          text: `Error communicating with AI Copilot: ${err.message}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        })
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex flex-col h-[480px] bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
      
      {/* Chat Header */}
      <div className="p-3 bg-slate-900 text-white border-b border-slate-800 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-indigo-600 rounded-md">
            <Bot className="w-4 h-4 text-white" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-slate-100">
              AI QA & Regulatory Copilot Chat
            </h4>
            <p className="text-[10px] text-slate-400">
              FDA 21 CFR 211 / EU GMP Guidance Assistant
            </p>
          </div>
        </div>
      </div>

      {/* Chat Scroll Area */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-slate-50/50">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.sender === 'assistant' && (
              <div className="w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                <Bot className="w-3.5 h-3.5" />
              </div>
            )}

            <div
              className={`max-w-[85%] rounded-xl p-3 text-xs leading-relaxed space-y-1.5 ${
                msg.sender === 'user'
                  ? 'bg-indigo-600 text-white rounded-tr-none'
                  : 'bg-white border border-slate-200/90 text-slate-800 shadow-2xs rounded-tl-none'
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.text}</p>

              {/* Timestamp */}
              <div
                className={`text-[9px] ${
                  msg.sender === 'user' ? 'text-indigo-200 text-right' : 'text-slate-400'
                }`}
              >
                {msg.timestamp}
              </div>

              {/* Suggested Followup Action Chips */}
              {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                <div className="pt-1 flex flex-wrap gap-1">
                  {msg.suggestedActions.map((action, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSend(action)}
                      className="text-[10px] bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-medium px-2 py-0.5 rounded border border-indigo-200/80 transition-colors"
                    >
                      • {action}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {msg.sender === 'user' && (
              <div className="w-7 h-7 rounded-full bg-slate-800 text-slate-200 flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                <User className="w-3.5 h-3.5" />
              </div>
            )}
          </div>
        ))}

        {isSending && (
          <div className="flex gap-2.5 justify-start">
            <div className="w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <Bot className="w-3.5 h-3.5" />
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-3 text-xs text-slate-500 italic flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500 animate-spin" />
              <span>Analyzing complaint context and FDA guidelines...</span>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Quick Question Prompts */}
      <div className="p-2 bg-slate-100 border-t border-slate-200 flex items-center gap-1.5 overflow-x-auto scrollbar-none shrink-0 text-[11px]">
        <span className="text-slate-400 font-medium shrink-0 text-[10px]">Quick Ask:</span>
        <button
          onClick={() => handleSend('Which fields are currently missing for FDA 21 CFR Part 211 compliance?')}
          className="bg-white hover:bg-slate-200 text-slate-700 px-2 py-1 rounded border border-slate-200 shrink-0 font-medium transition-colors"
        >
          Missing FDA Fields?
        </button>
        <button
          onClick={() => handleSend('Explain the AI root cause hypothesis for this complaint.')}
          className="bg-white hover:bg-slate-200 text-slate-700 px-2 py-1 rounded border border-slate-200 shrink-0 font-medium transition-colors"
        >
          Root Cause Analysis?
        </button>
        <button
          onClick={() => handleSend('What CAPA (Corrective and Preventive Actions) are recommended?')}
          className="bg-white hover:bg-slate-200 text-slate-700 px-2 py-1 rounded border border-slate-200 shrink-0 font-medium transition-colors"
        >
          Recommend CAPA?
        </button>
      </div>

      {/* Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Copilot about FDA compliance, CAPA, or batch history..."
          className="flex-1 text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
        />
        <button
          type="submit"
          disabled={!input.trim() || isSending}
          className={`p-2 rounded-lg text-white transition-all ${
            !input.trim() || isSending
              ? 'bg-slate-300 cursor-not-allowed'
              : 'bg-indigo-600 hover:bg-indigo-700 active:scale-95'
          }`}
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
