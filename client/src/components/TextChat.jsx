import { useState, useRef, useEffect } from 'react';
import { useAppStore } from '../store/appStore';
import { FiSend, FiX } from 'react-icons/fi';

export default function TextChat({ isOpen, onClose }) {
    const [message, setMessage] = useState('');
    const messagesEndRef = useRef(null);
    const { messages, sendMessage, isInChat } = useAppStore();

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = (e) => {
        e.preventDefault();
        if (message.trim() && isInChat) {
            sendMessage(message);
            setMessage('');
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed right-6 bottom-6 w-96 h-[600px] bg-surface rounded-xl shadow-2xl flex flex-col z-50 animate-slide-up">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-surface-light">
                <h3 className="text-lg font-semibold text-white">Text Chat</h3>
                <button
                    onClick={onClose}
                    className="p-2 hover:bg-surface-light rounded-lg transition-colors"
                >
                    <FiX className="w-5 h-5 text-gray-400" />
                </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 ? (
                    <div className="text-center text-gray-400 mt-8">
                        No messages yet. Start chatting!
                    </div>
                ) : (
                    messages.map((msg, index) => (
                        <div
                            key={index}
                            className={`flex ${msg.isSent ? 'justify-end' : 'justify-start'}`}
                        >
                            <div
                                className={`max-w-[80%] px-4 py-2 rounded-lg ${msg.isSent
                                        ? 'bg-primary text-white'
                                        : 'bg-surface-light text-gray-200'
                                    }`}
                            >
                                <p className="text-sm break-words">{msg.text}</p>
                            </div>
                        </div>
                    ))
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-4 border-t border-surface-light">
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Type a message..."
                        maxLength={1000}
                        disabled={!isInChat}
                        className="flex-1 px-4 py-2 bg-surface-light border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary disabled:opacity-50"
                    />
                    <button
                        type="submit"
                        disabled={!message.trim() || !isInChat}
                        className="px-4 py-2 bg-primary hover:bg-primary-dark rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <FiSend className="w-5 h-5 text-white" />
                    </button>
                </div>
            </form>
        </div>
    );
}
