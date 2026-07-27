import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, Bot, User, Paperclip, FileText, Upload, CheckCircle2 } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppStore';
import {
  addMessage,
  setIsExtracting,
} from '../../store/copilotSlice';
import { setComplaintData, updateField } from '../../store/complaintSlice';
import { ChatMessage } from '../../types/complaint';

export const AIIntakeAssistant: React.FC = () => {
  const dispatch = useAppDispatch();
  const messages = useAppSelector((state) => state.copilot.messages);
  const complaintState = useAppSelector((state) => state.complaint);

  const [chatInput, setChatInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState<string>('');
  const [isDragOver, setIsDragOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isProcessing]);

  // Handle File Upload
  const handleFileUpload = (file: File) => {
    if (!file) return;

    const sizeFormatted = `${(file.size / 1024).toFixed(1)} KB`;
    const reader = new FileReader();

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Add User message with Attachment
    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: `📄 ${file.name}`,
      timestamp,
      attachment: {
        name: file.name,
        size: sizeFormatted,
        type: file.type || 'application/octet-stream',
      },
    };

    dispatch(addMessage(userMsg));
    setIsProcessing(true);
    setProcessingStatus('Analyzing document...');
    dispatch(setIsExtracting(true));

    const isTextLike = file.type.includes('text') || file.name.endsWith('.txt') || file.name.endsWith('.csv') || file.name.endsWith('.eml');

    if (isTextLike) {
      reader.onload = async (event) => {
        const text = event.target?.result as string;
        await runExtractionApi(text, file.name, file.type);
      };
      reader.readAsText(file);
    } else {
      reader.onload = async (event) => {
        const base64 = (event.target?.result as string).split(',')[1];
        await runExtractionApi('', file.name, file.type, base64);
      };
      reader.readAsDataURL(file);
    }
  };

  // Run Extraction API & update form
  const runExtractionApi = async (documentText: string, documentName: string, documentType: string, documentBase64?: string) => {
    try {
      setProcessingStatus('Analyzing document...');

      const response = await fetch('/api/extract-complaint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentText,
          documentName,
          documentType,
          documentBase64,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to extract document contents.');
      }

      const extracted = result.data;

      // Update Redux Complaint Store automatically
      dispatch(setComplaintData(extracted));

      // Standard concise response
      const responseText = 'Complaint extracted successfully.\nCustomer Complaint Form updated.';

      dispatch(
        addMessage({
          id: `bot-${Date.now()}`,
          sender: 'assistant',
          text: responseText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          extractedPayload: extracted,
        })
      );
    } catch (err: any) {
      let errMsg = err?.message || 'Unknown error occurred.';
      if (errMsg.includes('API key not valid') || errMsg.includes('API_KEY_INVALID') || errMsg.includes('GEMINI_API_KEY')) {
        errMsg = 'Gemini API key is invalid or missing. Please configure a valid GEMINI_API_KEY in the Settings menu.';
      }
      dispatch(
        addMessage({
          id: `err-${Date.now()}`,
          sender: 'assistant',
          text: `Unable to process document: ${errMsg}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        })
      );
    } finally {
      setIsProcessing(false);
      setProcessingStatus('');
      dispatch(setIsExtracting(false));
    }
  };

  // Send Text Message or Edit Request
  const handleSendText = async () => {
    const text = chatInput.trim();
    if (!text || isProcessing) return;

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    dispatch(
      addMessage({
        id: `usr-${Date.now()}`,
        sender: 'user',
        text,
        timestamp,
      })
    );

    setChatInput('');
    setIsProcessing(true);
    setProcessingStatus('Processing message...');

    try {
      const response = await fetch('/api/copilot-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          complaintContext: complaintState,
          chatHistory: messages,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to process request.');
      }

      // If AI identified field updates, dispatch them to Redux Complaint Store
      if (data.updatedFields && typeof data.updatedFields === 'object') {
        Object.entries(data.updatedFields).forEach(([field, val]) => {
          if (val !== undefined && val !== null) {
            dispatch(updateField({ field: field as any, value: val }));
          }
        });
      }

      dispatch(
        addMessage({
          id: `bot-${Date.now()}`,
          sender: 'assistant',
          text: data.reply || 'Complaint details updated successfully.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        })
      );
    } catch (err: any) {
      let errMsg = err?.message || 'Error processing message.';
      if (errMsg.includes('API key not valid') || errMsg.includes('API_KEY_INVALID') || errMsg.includes('GEMINI_API_KEY')) {
        errMsg = 'Gemini API key is invalid or missing. Please configure a valid GEMINI_API_KEY in the Settings menu.';
      }
      dispatch(
        addMessage({
          id: `err-${Date.now()}`,
          sender: 'assistant',
          text: `Error processing request: ${errMsg}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        })
      );
    } finally {
      setIsProcessing(false);
      setProcessingStatus('');
    }
  };

  // Drag and Drop handlers on the Chat area
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileUpload(file);
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`h-full flex flex-col bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden font-sans relative ${
        isDragOver ? 'ring-2 ring-blue-500 bg-blue-50/20' : ''
      }`}
    >
      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFileUpload(file);
          e.target.value = '';
        }}
        accept=".pdf,.docx,.txt,.eml,.csv,.png,.jpg,.jpeg"
        className="hidden"
      />

      {/* Drag & Drop Overlay */}
      {isDragOver && (
        <div className="absolute inset-0 bg-blue-500/10 backdrop-blur-xs border-2 border-dashed border-blue-500 rounded-2xl z-50 flex flex-col items-center justify-center p-6 text-center pointer-events-none">
          <Upload className="w-10 h-10 text-blue-600 animate-bounce mb-2" />
          <p className="text-sm font-bold text-blue-900">Drop complaint document here</p>
          <p className="text-xs text-blue-700">PDF, DOCX, TXT, EML or Image</p>
        </div>
      )}

      {/* Top Header */}
      <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between shrink-0 bg-white">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-sm text-slate-900 tracking-tight">
              AI Complaint Intake Assistant
            </h2>
          </div>
        </div>
      </div>

      {/* Scrollable Conversation Stream */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 ${
              msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            {/* Avatar */}
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-white text-xs font-bold mt-1 shadow-2xs ${
                msg.sender === 'user'
                  ? 'bg-slate-800'
                  : 'bg-blue-600'
              }`}
            >
              {msg.sender === 'user' ? (
                <User className="w-4 h-4 text-white" />
              ) : (
                <Bot className="w-4 h-4 text-white" />
              )}
            </div>

            {/* Bubble Container */}
            <div
              className={`max-w-[85%] sm:max-w-[80%] space-y-1.5 ${
                msg.sender === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              {/* Attachment Bubble if present */}
              {msg.attachment && (
                <div className="bg-blue-50/90 border border-blue-200/90 rounded-2xl p-3 flex items-center gap-3 shadow-2xs">
                  <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-blue-950 truncate">
                      {msg.attachment.name}
                    </p>
                    <p className="text-[10px] text-blue-700/80 font-medium">
                      {msg.attachment.size}
                    </p>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                </div>
              )}

              {/* Text Message Bubble */}
              {msg.text && (
                <div
                  className={`rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-2xs whitespace-pre-wrap ${
                    msg.sender === 'user'
                      ? 'bg-blue-600 text-white rounded-tr-xs font-medium'
                      : 'bg-slate-100/90 border border-slate-200/70 text-slate-800 rounded-tl-xs font-normal'
                  }`}
                >
                  {msg.text}
                </div>
              )}

              {/* Timestamp */}
              <span
                className={`text-[9px] font-medium block px-1 ${
                  msg.sender === 'user' ? 'text-right text-slate-400' : 'text-slate-400'
                }`}
              >
                {msg.timestamp}
              </span>
            </div>
          </div>
        ))}

        {/* Processing/Loading Inline Bubble */}
        {isProcessing && (
          <div className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 mt-1 shadow-2xs">
              <Bot className="w-4 h-4" />
            </div>

            <div className="bg-slate-100/90 border border-slate-200/70 rounded-2xl rounded-tl-xs px-4 py-3 text-xs text-slate-700 flex items-center gap-2.5 shadow-2xs">
              <Sparkles className="w-4 h-4 text-blue-600 animate-spin shrink-0" />
              <span className="font-medium italic">{processingStatus || 'Analyzing document...'}</span>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Fixed Sticky Bottom Input Area */}
      <div className="p-3.5 md:p-4 bg-white border-t border-slate-100 shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendText();
          }}
          className="relative flex items-center bg-slate-50/90 hover:bg-slate-100/60 focus-within:bg-white border border-slate-200/90 focus-within:border-blue-500 rounded-2xl px-3 py-1.5 transition-all shadow-2xs"
        >
          {/* Attachment Paperclip Button */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessing}
            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all shrink-0 disabled:opacity-50"
            title="Attach Complaint Document (PDF, DOCX, TXT, EML, Image)"
          >
            <Paperclip className="w-4 h-4" />
          </button>

          {/* Text Input */}
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            disabled={isProcessing}
            placeholder="Describe the complaint or attach a document..."
            className="flex-1 text-xs bg-transparent border-0 px-2.5 py-2 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-0 disabled:opacity-50"
          />

          {/* Send Button */}
          <button
            type="submit"
            disabled={!chatInput.trim() || isProcessing}
            className={`p-2 rounded-xl text-white transition-all shrink-0 ${
              !chatInput.trim() || isProcessing
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 active:scale-95 text-white shadow-xs'
            }`}
            title="Send Message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
