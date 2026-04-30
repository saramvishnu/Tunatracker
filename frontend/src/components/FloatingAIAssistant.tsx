import React, { useState, useRef, useEffect } from 'react';
import { Send, X, Bot, History, Clock } from 'lucide-react';
import api from '../services/api';

interface Message {
    role: 'user' | 'assistant';
    content: string;
    createdAt?: string;
}

const FloatingAIAssistant: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [viewMode, setViewMode] = useState<'current' | 'history'>('current');
    const [prompt, setPrompt] = useState('');
    const initialMessage: Message[] = [
        { role: 'assistant', content: 'Hello! I am Tuna AI, your project assistant. How can I help you today?' }
    ];
    const [messages, setMessages] = useState<Message[]>(initialMessage);
    const [history, setHistory] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isFetchingHistory, setIsFetchingHistory] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        if (viewMode === 'current') {
            scrollToBottom();
        }
    }, [messages, viewMode]);

    const fetchHistory = async () => {
        setIsFetchingHistory(true);
        try {
            const res = await api.get('/ai/history');
            setHistory(res.data);
        } catch (error) {
            console.error('Failed to fetch history:', error);
        } finally {
            setIsFetchingHistory(false);
        }
    };

    const handleSend = async () => {
        if (!prompt.trim() || isLoading) return;

        const userMessage: Message = { role: 'user', content: prompt };
        setMessages(prev => [...prev, userMessage]);
        setPrompt('');
        setIsLoading(true);

        try {
            const response = await api.post('/ai', { prompt });
            const aiMessage: Message = { role: 'assistant', content: response.data.response };
            setMessages(prev => [...prev, aiMessage]);
        } catch (error) {
            console.error('AI Error:', error);
            const errorMessage: Message = { role: 'assistant', content: 'AI is not available right now' };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const toggleChat = () => {
        if (!isOpen) {
            fetchHistory(); // Load history when opening
        } else {
            setMessages(initialMessage);
            setPrompt('');
            setViewMode('current');
        }
        setIsOpen(!isOpen);
    };

    return (
        <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 1000 }}>
            {/* Chat Window */}
            {isOpen && (
                <div style={{
                    position: 'absolute',
                    bottom: '4.5rem',
                    right: 0,
                    width: '380px',
                    height: '550px',
                    backgroundColor: 'rgba(255, 255, 255, 0.98)',
                    backdropFilter: 'blur(20px)',
                    borderRadius: '2rem',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.15)',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    border: '1px solid rgba(99, 102, 241, 0.1)',
                    animation: 'fadeInUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
                }}>
                    {/* Header */}
                    <div style={{
                        padding: '1.25rem 1.5rem',
                        background: 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)',
                        color: 'white',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                            <div className="animate-bot" style={{
                                background: 'rgba(255, 255, 255, 0.2)',
                                padding: '8px',
                                borderRadius: '12px'
                            }}>
                                <Bot size={22} />
                            </div>
                            <div>
                                <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
                                    {viewMode === 'history' ? 'Chat History' : 'Tuna AI'}
                                </h2>
                                <span style={{ fontSize: '0.7rem', opacity: 0.8, display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <span style={{ width: '6px', height: '6px', background: '#4ade80', borderRadius: '50%' }}></span>
                                    {viewMode === 'history' ? `${history.length} messages saved` : 'Assistant Online'}
                                </span>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button 
                                onClick={() => {
                                    setViewMode(viewMode === 'current' ? 'history' : 'current');
                                    if (viewMode === 'current') fetchHistory();
                                }}
                                title={viewMode === 'current' ? "View History" : "Back to Chat"}
                                style={{
                                    background: 'rgba(255, 255, 255, 0.15)',
                                    border: 'none',
                                    color: 'white',
                                    cursor: 'pointer',
                                    padding: '10px',
                                    borderRadius: '50%',
                                    transition: 'all 0.2s',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}
                            >
                                {viewMode === 'current' ? <History size={20} /> : <Send size={20} style={{ transform: 'rotate(-45deg)' }} />}
                            </button>
                            <button onClick={toggleChat} style={{
                                background: 'rgba(255, 255, 255, 0.15)',
                                border: 'none',
                                color: 'white',
                                cursor: 'pointer',
                                padding: '10px',
                                borderRadius: '50%',
                                transition: 'all 0.2s'
                            }}>
                                <X size={20} />
                            </button>
                        </div>
                    </div>

                    {/* Chat Content */}
                    <div style={{
                        flex: 1,
                        padding: '1.5rem',
                        overflowY: 'auto',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '1.2rem',
                        background: 'linear-gradient(180deg, #ffffff 0%, #f1f5f9 100%)'
                    }}>
                        {viewMode === 'current' ? (
                            <>
                                {/* HERO WELCOME SCREEN */}
                                {messages.length === 1 && (
                                    <div style={{
                                        flex: 1,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        textAlign: 'center',
                                        animation: 'fadeInUp 0.6s ease-out'
                                    }}>
                                        <div className="animate-bot" style={{
                                            fontSize: '3rem',
                                            marginBottom: '1rem',
                                            filter: 'drop-shadow(0 10px 15px rgba(99, 102, 241, 0.2))'
                                        }}>
                                            🤖
                                        </div>
                                        <h1 style={{
                                            fontSize: '1.5rem',
                                            fontWeight: 900,
                                            margin: '0 0 0.5rem 0',
                                            background: 'linear-gradient(to bottom, #1e1b4b, #4338ca)',
                                            WebkitBackgroundClip: 'text',
                                            WebkitTextFillColor: 'transparent',
                                            lineHeight: 1
                                        }}>
                                            Tuna AI
                                        </h1>
                                        <p style={{
                                            color: '#475569',
                                            fontSize: '1.1rem',
                                            fontWeight: 500,
                                            maxWidth: '280px',
                                            margin: '0 auto 1.5rem auto'
                                        }}>
                                            Your ultra-fast project intelligence partner.
                                        </p>
                                        <button 
                                            onClick={() => setViewMode('history')}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '0.5rem',
                                                padding: '0.6rem 1.2rem',
                                                background: '#f1f5f9',
                                                border: 'none',
                                                borderRadius: '2rem',
                                                color: '#6366f1',
                                                fontWeight: 600,
                                                fontSize: '0.85rem',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            <History size={16} /> View Chat History
                                        </button>
                                    </div>
                                )}

                                {/* MESSAGES */}
                                {messages.length > 1 && messages.map((msg, idx) => (
                                    <div key={idx} style={{
                                        alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                                        maxWidth: '85%',
                                        padding: '1rem 1.25rem',
                                        borderRadius: msg.role === 'user' ? '1.5rem 1.5rem 0.25rem 1.5rem' : '1.5rem 1.5rem 1.5rem 0.25rem',
                                        fontSize: '0.95rem',
                                        fontWeight: msg.role === 'user' ? 500 : 400,
                                        lineHeight: '1.5',
                                        backgroundColor: msg.role === 'user' ? '#6366f1' : 'white',
                                        color: msg.role === 'user' ? 'white' : '#1e293b',
                                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.04)',
                                        border: msg.role === 'assistant' ? '1px solid #e2e8f0' : 'none',
                                        animation: 'slideIn 0.3s ease-out'
                                    }}>
                                        {msg.content}
                                    </div>
                                ))}
                            </>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {isFetchingHistory ? (
                                    <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                                        <Clock size={32} className="spin" style={{ margin: '0 auto 1rem' }} />
                                        <p>Loading history...</p>
                                    </div>
                                ) : history.length > 0 ? (
                                    history.map((msg, idx) => (
                                        <div key={idx} style={{
                                            alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                                            maxWidth: '85%',
                                            padding: '0.85rem 1rem',
                                            borderRadius: '1rem',
                                            fontSize: '0.85rem',
                                            backgroundColor: msg.role === 'user' ? '#e0e7ff' : '#f8fafc',
                                            color: '#1e293b',
                                            border: '1px solid #e2e8f0'
                                        }}>
                                            <div style={{ fontSize: '0.7rem', color: '#64748b', marginBottom: '0.25rem', fontWeight: 700 }}>
                                                {msg.role === 'user' ? 'You' : 'Assistant'} · {msg.createdAt ? new Date(msg.createdAt).toLocaleDateString() : ''}
                                            </div>
                                            {msg.content}
                                        </div>
                                    ))
                                ) : (
                                    <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#94a3b8' }}>
                                        <History size={40} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                                        <p>No chat history found.</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {isLoading && viewMode === 'current' && (
                            <div style={{ alignSelf: 'flex-start', display: 'flex', gap: '8px', padding: '1rem', background: 'white', borderRadius: '1rem', border: '1px solid #e2e8f0' }}>
                                <div style={{ width: '8px', height: '8px', background: '#6366f1', borderRadius: '50%', animation: 'bounce 0.6s infinite alternate' }}></div>
                                <div style={{ width: '8px', height: '8px', background: '#6366f1', borderRadius: '50%', animation: 'bounce 0.6s infinite alternate 0.2s' }}></div>
                                <div style={{ width: '8px', height: '8px', background: '#6366f1', borderRadius: '50%', animation: 'bounce 0.6s infinite alternate 0.4s' }}></div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {viewMode === 'current' && (
                        /* Footer Input */
                        <div style={{
                            padding: '1.25rem 1.5rem',
                            background: 'white',
                            borderTop: '1px solid #f1f5f9',
                            display: 'flex',
                            gap: '0.8rem'
                        }}>
                            <input
                                type="text"
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                placeholder="Type a message..."
                                style={{
                                    flex: 1,
                                    padding: '0.75rem 1rem',
                                    borderRadius: '1rem',
                                    border: '2px solid #f1f5f9',
                                    outline: 'none',
                                    fontSize: '0.9rem',
                                    transition: 'all 0.2s'
                                }}
                            />
                            <button
                                onClick={handleSend}
                                disabled={isLoading || !prompt.trim()}
                                style={{
                                    background: '#6366f1',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '1rem',
                                    width: '2.8rem',
                                    height: '2.8rem',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    transition: 'all 0.2s'
                                }}
                            >
                                <Send size={18} />
                            </button>
                        </div>
                    )}

                </div>
            )}

            {/* Float Trigger */}
            <button
                onClick={toggleChat}
                className={!isOpen ? 'animate-glow' : ''}
                style={{
                    width: '4.5rem',
                    height: '4.5rem',

                    borderRadius: '1.5rem',
                    backgroundColor: '#6366f1',
                    color: 'white',
                    border: 'none',
                    boxShadow: '0 20px 25px -5px rgba(99, 102, 241, 0.4)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    transform: isOpen ? 'rotate(135deg)' : 'none'
                }}
            >
                {isOpen ? <X size={32} /> : (
                    <div className="animate-bot">
                        <Bot size={32} />
                    </div>
                )}
            </button>
        </div>
    );
};

export default FloatingAIAssistant;


