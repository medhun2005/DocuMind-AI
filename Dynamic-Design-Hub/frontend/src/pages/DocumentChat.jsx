import { useState, useRef, useEffect } from 'react';
import { Upload, Send, File, Loader2 } from 'lucide-react';
import { uploadDocument, askQuestion, getHistory } from '../api/client';
import { motion, AnimatePresence } from 'framer-motion';

const DocumentChat = () => {
  const [file, setFile] = useState(null);
  const [fileId, setFileId] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const handleFileChange = async (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setIsUploading(true);
      try {
        const data = await uploadDocument(selectedFile);
        setFileId(data.fileId);
        setMessages([{ role: 'system', content: `Document "${selectedFile.name}" processed. Ask me anything about it!` }]);
      } catch (error) {
        console.error("Upload failed", error);
        alert("Upload failed");
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || !fileId) return;

    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const data = await askQuestion(userMsg.content, fileId);
      setMessages(prev => [...prev, { role: 'ai', content: data.answer }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'system', content: "Error getting answer." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-100px)] flex flex-col gap-6">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Document Intelligence</h1>
          <p className="text-gray-400">Chat with your documents using RAG.</p>
        </div>
      </header>

      <div className="flex-1 flex gap-6 overflow-hidden">
        {/* Upload Card / Sidebar */}
        <div className="w-80 flex-shrink-0 flex flex-col gap-4">
          <div className="glass-panel p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Upload size={18} className="text-cyan-400" />
              Upload Source
            </h3>
            
            {!fileId ? (
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-700 rounded-lg cursor-pointer hover:border-cyan-500/50 hover:bg-white/5 transition-all">
                {isUploading ? (
                  <Loader2 className="animate-spin text-cyan-400" />
                ) : (
                  <>
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <p className="mb-2 text-sm text-gray-400"><span className="font-semibold">Click to upload</span> PDF</p>
                      <p className="text-xs text-gray-500">MAX 10MB</p>
                    </div>
                    <input type="file" className="hidden" accept=".pdf,.txt" onChange={handleFileChange} />
                  </>
                )}
              </label>
            ) : (
              <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg flex items-center gap-3 text-green-400">
                <File size={20} />
                <div className="overflow-hidden">
                  <p className="text-sm font-medium truncate">{file?.name}</p>
                  <p className="text-xs opacity-70">Ready to chat</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 glass-panel flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
            {messages.length === 0 && !fileId && (
              <div className="h-full flex items-center justify-center text-gray-500">
                Upload a document to start chatting
              </div>
            )}
            
            <AnimatePresence>
              {messages.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[80%] p-4 rounded-xl ${
                    msg.role === 'user' 
                      ? 'bg-blue-600 text-white rounded-br-none' 
                      : msg.role === 'system'
                      ? 'bg-gray-800 text-gray-300 text-sm'
                      : 'bg-white/10 backdrop-blur-sm border border-white/5 rounded-bl-none'
                  }`}>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white/5 p-4 rounded-xl rounded-bl-none flex gap-2 items-center">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75" />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSend} className="p-4 border-t border-glassBorder flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={fileId ? "Ask a question about the document..." : "Upload a file first..."}
              disabled={!fileId || isLoading}
              className="flex-1 bg-black/20 border border-glassBorder rounded-lg px-4 py-3 focus:outline-none focus:border-cyan-500/50 transition-all placeholder-gray-500"
            />
            <button
              type="submit"
              disabled={!fileId || isLoading || !input.trim()}
              className="p-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-white"
            >
              <Send size={20} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default DocumentChat;
