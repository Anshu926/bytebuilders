import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import { FaPaperPlane, FaRobot, FaUser, FaSpinner } from 'react-icons/fa';
import '../index.css';

const AiChat = () => {
    const [messages, setMessages] = useState([
        { sender: 'ai', text: "Hello! I'm your AI Medical Assistant. I have access to the patient database. Ask me anything about patients, scan histories, or general statistics." }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMessage = { sender: 'user', text: input };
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
            const errorMessage = { sender: 'ai', text: "I'm sorry, I encountered an error connecting to the server. Please try again later." };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="animate-fade-in" style={{
            maxWidth: '1000px',
            margin: '0 auto',
            height: 'calc(100vh - 120px)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem'
        }}>
            <header style={{ textAlign: 'center', marginBottom: '0.5rem' }}>
                <h1 className="text-gradient" style={{ fontSize: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}>
                    <FaRobot color="var(--primary)" /> AI Medical Assistant
                </h1>
                <p style={{ color: 'var(--text-secondary)' }}>Powered by Gemini 1.5 Flash</p>
            </header>

            {/* Chat Window */}
            <div className="glass-panel" style={{
                flex: 1,
                overflowY: 'auto',
                padding: '2rem',
                borderRadius: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.5rem',
                background: 'rgba(255, 255, 255, 0.6)'
            }}>
                {messages.map((msg, index) => (
                    <div
                        key={index}
                        style={{
                            display: 'flex',
                            justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                            alignItems: 'flex-start',
                            gap: '1rem'
                        }}
                    >
                        {msg.sender === 'ai' && (
                            <div style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'white',
                                flexShrink: 0,
                                boxShadow: 'var(--shadow-sm)'
                            }}>
                                <FaRobot size={20} />
                            </div>
                        )}

                        <div style={{
                            maxWidth: '75%',
                            padding: '1.25rem',
                            borderRadius: '1.25rem',
                            background: msg.sender === 'user' ? 'var(--primary)' : 'white',
                            color: msg.sender === 'user' ? 'white' : 'var(--text-main)',
                            borderTopLeftRadius: msg.sender === 'ai' ? '4px' : '1.25rem',
                            borderTopRightRadius: msg.sender === 'user' ? '4px' : '1.25rem',
                            boxShadow: 'var(--shadow-sm)',
                            lineHeight: '1.6'
                        }}>
                            {msg.sender === 'ai' ? (
                                <ReactMarkdown
                                    components={{
                                        // Custom styling for markdown elements
                                        p: ({ node, ...props }) => <p style={{ margin: '0 0 0.5rem 0' }} {...props} />,
                                        ul: ({ node, ...props }) => <ul style={{ paddingLeft: '1.5rem', margin: '0.5rem 0' }} {...props} />,
                                        li: ({ node, ...props }) => <li style={{ marginBottom: '0.25rem' }} {...props} />,
                                        strong: ({ node, ...props }) => <strong style={{ color: 'var(--primary)', fontWeight: '600' }} {...props} />,
                                        table: ({ node, ...props }) => <table style={{ borderCollapse: 'collapse', width: '100%', margin: '1rem 0' }} {...props} />,
                                        th: ({ node, ...props }) => <th style={{ borderBottom: '2px solid var(--border)', padding: '0.5rem', textAlign: 'left' }} {...props} />,
                                        td: ({ node, ...props }) => <td style={{ borderBottom: '1px solid var(--border)', padding: '0.5rem' }} {...props} />
                                    }}
                                >
                                    {msg.text}
                                </ReactMarkdown>
                            ) : (
                                msg.text
                            )}
                        </div>

                        {msg.sender === 'user' && (
                            <div style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '50%',
                                background: 'var(--bg-card)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'var(--text-secondary)',
                                flexShrink: 0,
                                border: '1px solid var(--border)'
                            }}>
                                <FaUser size={18} />
                            </div>
                        )}
                    </div>
                ))}

                {loading && (
                    <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                            <FaRobot size={20} />
                        </div>
                        <div style={{ background: 'white', padding: '1rem 1.5rem', borderRadius: '1.25rem', borderTopLeftRadius: '4px', boxShadow: 'var(--shadow-sm)' }}>
                            <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                                <div className="typing-dot" style={{ width: '8px', height: '8px', background: 'var(--text-secondary)', borderRadius: '50%', animation: 'bounce 1.4s infinite ease-in-out both', animationDelay: '0s' }}></div>
                                <div className="typing-dot" style={{ width: '8px', height: '8px', background: 'var(--text-secondary)', borderRadius: '50%', animation: 'bounce 1.4s infinite ease-in-out both', animationDelay: '0.2s' }}></div>
                                <div className="typing-dot" style={{ width: '8px', height: '8px', background: 'var(--text-secondary)', borderRadius: '50%', animation: 'bounce 1.4s infinite ease-in-out both', animationDelay: '0.4s' }}></div>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={handleSend} style={{ position: 'relative' }}>
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask about patient history, statistics, or medical insights..."
                    disabled={loading}
                    className="glass-panel"
                    style={{
                        width: '100%',
                        padding: '1.25rem 4rem 1.25rem 1.5rem',
                        borderRadius: '2rem',
                        border: '1px solid white',
                        outline: 'none',
                        fontSize: '1rem',
                        boxShadow: 'var(--shadow-lg)'
                    }}
                />
                <button
                    type="submit"
                    disabled={loading || !input.trim()}
                    style={{
                        position: 'absolute',
                        right: '10px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        width: '45px',
                        height: '45px',
                        borderRadius: '50%',
                        background: 'var(--primary)',
                        color: 'white',
                        border: 'none',
                        cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.2s',
                        opacity: loading || !input.trim() ? 0.7 : 1
                    }}
                >
                    {loading ? <FaSpinner className="spin" /> : <FaPaperPlane size={18} style={{ marginLeft: '-2px' }} />}
                </button>
            </form>
        </div>
    );
};

export default AiChat;
