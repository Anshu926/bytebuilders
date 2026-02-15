import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { FaPaperPlane, FaRobot, FaUser, FaSpinner, FaTimes, FaCommentDots } from 'react-icons/fa';
import '../index.css';

const ChatWidget = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { sender: 'ai', text: "Hello! I'm your AI Medical Assistant. I compare patient scans to detect changes. Ask me about a patient's history!" }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if (isOpen) {
            scrollToBottom();
        }
    }, [messages, isOpen]);

    const handleSend = async (text) => {
        // Handle input correctly (string or event)
        let messageText = input;

        if (typeof text === 'object' && text?.preventDefault) {
            text.preventDefault();
        } else if (typeof text === 'string') {
            messageText = text;
        }

        if (!messageText.trim()) return;

        const userMessage = { sender: 'user', text: messageText };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setLoading(true);

        try {
            const res = await axios.post('http://localhost:5000/api/patients/chat', {
                message: userMessage.text
            });

            const aiMessage = { sender: 'ai', text: res.data.reply };
            setMessages(prev => [...prev, aiMessage]);
        } catch (error) {
            console.error("Chat Error:", error);
            const errorMessage = { sender: 'ai', text: "I'm having trouble connecting. Please try again in a moment." };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setLoading(false);
        }
    };

    const suggestions = [

    ];

    return (
        <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 1000, display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>

            {/* Chat Window Popup */}
            {isOpen && (
                <div className="glass-panel animate-fade-in" style={{
                    width: '380px',
                    height: '600px',
                    marginBottom: '1rem',
                    borderRadius: '1.5rem',
                    display: 'flex',
                    flexDirection: 'column',
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    border: '1px solid rgba(255, 255, 255, 0.5)',
                    overflow: 'hidden'
                }}>
                    {/* Header */}
                    <div style={{
                        padding: '1.25rem',
                        background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                        color: 'white',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{
                                width: '35px', height: '35px', background: 'rgba(255,255,255,0.2)',
                                borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center'
                            }}>
                                <FaRobot size={18} />
                            </div>
                            <div>
                                <span style={{ fontWeight: 600, display: 'block', fontSize: '1rem' }}>AI Assistant</span>
                                <span style={{ fontSize: '0.75rem', opacity: 0.9, display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#4ade80' }}></span> Online
                                </span>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', opacity: 0.8, padding: '5px' }}
                        >
                            <FaTimes size={18} />
                        </button>
                    </div>

                    {/* Messages Area */}
                    <div style={{ flex: 1, padding: '1rem', overflowY: 'auto', background: '#f8fafc' }}>

                        {/* Suggestions */}
                        {messages.length === 1 && (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem', justifyContent: 'center' }}>
                                {suggestions.map((s, i) => (
                                    <button
                                        key={i}
                                        onClick={() => handleSend(s)}
                                        style={{
                                            padding: '0.5rem 0.8rem',
                                            borderRadius: '20px',
                                            border: '1px solid var(--primary)',
                                            background: 'rgba(37, 99, 235, 0.05)',
                                            color: 'var(--primary)',
                                            fontSize: '0.8rem',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s'
                                        }}
                                        onMouseOver={(e) => e.target.style.background = 'rgba(37, 99, 235, 0.1)'}
                                        onMouseOut={(e) => e.target.style.background = 'rgba(37, 99, 235, 0.05)'}
                                    >
                                        {s}
                                    </button>
                                ))}
                            </div>
                        )}

                        {messages.map((msg, index) => (
                            <div key={index} style={{
                                display: 'flex',
                                justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                                marginBottom: '1rem'
                            }}>
                                <div style={{
                                    maxWidth: '85%',
                                    padding: '0.85rem 1.15rem',
                                    borderRadius: '1.25rem',
                                    background: msg.sender === 'user' ? 'var(--primary)' : 'white',
                                    color: msg.sender === 'user' ? 'white' : 'var(--text-main)',
                                    borderTopLeftRadius: msg.sender === 'ai' ? '4px' : '1.25rem',
                                    borderTopRightRadius: msg.sender === 'user' ? '4px' : '1.25rem',
                                    boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
                                    fontSize: '0.95rem',
                                    lineHeight: '1.5'
                                }}>
                                    {msg.sender === 'ai' ? (
                                        <ReactMarkdown
                                            remarkPlugins={[remarkGfm]}
                                            components={{
                                                p: ({ node, ...props }) => <p style={{ margin: '0 0 0.5rem 0' }} {...props} />,
                                                ul: ({ node, ...props }) => <ul style={{ paddingLeft: '1.25rem', margin: '0.5rem 0' }} {...props} />,
                                                li: ({ node, ...props }) => <li style={{ marginBottom: '0.25rem' }} {...props} />,
                                                table: ({ node, ...props }) => <table style={{ width: '100%', borderCollapse: 'collapse', margin: '0.5rem 0', fontSize: '0.85rem' }} {...props} />,
                                                th: ({ node, ...props }) => <th style={{ background: '#f1f5f9', padding: '0.5rem', textAlign: 'left', fontWeight: 600, borderBottom: '2px solid #e2e8f0' }} {...props} />,
                                                td: ({ node, ...props }) => <td style={{ padding: '0.5rem', borderBottom: '1px solid #e2e8f0' }} {...props} />,
                                                strong: ({ node, ...props }) => <strong style={{ color: 'var(--primary)', fontWeight: 600 }} {...props} />
                                            }}
                                        >
                                            {msg.text}
                                        </ReactMarkdown>
                                    ) : (
                                        msg.text
                                    )}
                                </div>
                            </div>
                        ))}
                        {loading && (
                            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', color: 'var(--text-secondary)', fontSize: '0.875rem', paddingLeft: '1rem' }}>
                                <div className="typing-dot" style={{ background: 'var(--primary)' }}></div>
                                <div className="typing-dot" style={{ background: 'var(--primary)', animationDelay: '0.2s' }}></div>
                                <div className="typing-dot" style={{ background: 'var(--primary)', animationDelay: '0.4s' }}></div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <form onSubmit={(e) => handleSend(e)} style={{ padding: '1rem', borderTop: '1px solid var(--border)', background: 'white', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask about patient trends..."
                            disabled={loading}
                            style={{
                                flex: 1,
                                padding: '0.85rem 1.25rem',
                                borderRadius: '2rem',
                                border: '1px solid #e2e8f0',
                                outline: 'none',
                                fontSize: '0.95rem',
                                background: '#f8fafc',
                                transition: 'border 0.2s'
                            }}
                            onFocus={(e) => e.target.style.border = '1px solid var(--primary)'}
                            onBlur={(e) => e.target.style.border = '1px solid #e2e8f0'}
                        />
                        <button
                            type="submit"
                            disabled={loading || !input.trim()}
                            style={{
                                width: '45px',
                                height: '45px',
                                borderRadius: '50%',
                                background: 'var(--primary)',
                                color: 'white',
                                border: 'none',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 2px 5px rgba(37, 99, 235, 0.3)',
                                transition: 'all 0.2s'
                            }}
                            onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                        >
                            {loading ? <FaSpinner className="spin" /> : <FaPaperPlane size={18} style={{ marginLeft: '-3px' }} />}
                        </button>
                    </form>
                </div>
            )}

            {/* Floating Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                    color: 'white',
                    border: 'none',
                    boxShadow: '0 4px 15px rgba(37, 99, 235, 0.4)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
                }}
                onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
                {isOpen ? <FaTimes size={24} /> : <FaCommentDots size={28} />}
            </button>
        </div>
    );
};

export default ChatWidget;
