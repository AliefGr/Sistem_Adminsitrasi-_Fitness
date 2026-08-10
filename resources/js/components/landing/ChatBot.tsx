import React, { useState, useRef, useEffect, useCallback } from 'react';
import './ChatBot.css';

/* ─── Helpers ────────────────────────────────────────────── */
const uid = () => Math.random().toString(36).slice(2);
const nowTime = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

/* ─── Logo asisten ───────────────────────────────────────── */
const AI_LOGO = '/logo_AI-asisten.png';

/* ─── Suggestion Chips ───────────────────────────────────── */
const SUGGESTIONS = [
    'Di mana lokasi Bandy Gym? 📍',
    'Berapa harga member per bulan? 💳',
    'Berapa harga kunjungan harian (visitor)? 🎟️',
    'Jam buka gym jam berapa? ⏰',
];

/* ─── Types ──────────────────────────────────────────────── */
interface Message {
    id: string;
    role: 'user' | 'assistant';
    text: string;
    ts: string;
    streaming?: boolean;
    error?: boolean;
}

const INIT_MSG: Message = {
    id: 'init',
    role: 'assistant',
    text: 'Halo! Saya Asisten Bandy Gym 🏋️\nTanya apa saja — lokasi, harga, jam buka, atau cara daftar member. Saya siap bantu! 💪',
    ts: nowTime(),
};

/* ─── Icons (inline SVG agar tidak perlu install react-icons) ─ */
const IconSend = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
);
const IconX = () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
);
const IconChevronDown = () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="6 9 12 15 18 9" />
    </svg>
);
const IconUser = () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
    </svg>
);
const IconDumbbell = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 5v14M18 5v14M2 9h4M18 9h4M2 15h4M18 15h4M6 9h12M6 15h12" />
    </svg>
);
const IconStar = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="none">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
);
const IconZap = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
);
const IconShield = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
);

/* ─── Message Content (markdown ringan + Custom Map Renderer) ── */
const MessageContent: React.FC<{ text: string; isStreaming?: boolean; isError?: boolean }> = ({ text, isStreaming, isError }) => {
    // Regex untuk mendeteksi markdown link, bold, dan inline code
    const parts = text.split(/(\[[^\]]+\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*)/g);
    const hasMap = text.includes('maps.google.com') || text.includes('Jalan Revolusi No 3');
    const hasWA = text.includes('wa.me/6285642864305') || text.includes('085642864305');

    return (
        <div>
            <p className={`cb-msg-text${isError ? ' cb-msg-error' : ''}`}>
                {parts.map((part, i) => {
                    // Render Markdown Link [text](url)
                    if (part.startsWith('[') && part.includes('](')) {
                        const match = part.match(/\[([^\]]+)\]\(([^)]+)\)/);
                        if (match) {
                            return (
                                <a
                                    key={i}
                                    href={match[2]}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="underline text-[#f97316] hover:text-[#ea580c] font-semibold transition-colors"
                                >
                                    {match[1]}
                                </a>
                            );
                        }
                    }
                    if (part.startsWith('`') && part.endsWith('`'))
                        return <code key={i} className="cb-inline-code">{part.slice(1, -1)}</code>;
                    if (part.startsWith('**') && part.endsWith('**'))
                        return <strong key={i}>{part.slice(2, -2)}</strong>;
                    return part.split('\n').map((line, j, arr) => (
                        <React.Fragment key={`${i}-${j}`}>
                            {line}
                            {j < arr.length - 1 && <br />}
                        </React.Fragment>
                    ));
                })}
                {isStreaming && <span className="cb-cursor" aria-hidden="true" />}
            </p>

            {/* Tampilkan Peta interaktif di dalam bubble chat jika selesai streaming */}
            {hasMap && !isStreaming && (
                <div style={{
                    marginTop: '10px',
                    borderRadius: '10px',
                    overflow: 'hidden',
                    border: '1px solid rgba(249, 115, 22, 0.3)',
                    height: '180px',
                    width: '100%',
                    minWidth: '220px'
                }}>
                    <iframe
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3954.4404168794317!2d109.57100507482934!3d-7.635694575519307!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e7ab50070356b1b%3A0x7190c060acbb2aa!2sBANDY%20GYM%2FFITNESS%20KARANGANYAR!5e0!3m2!1sid!2sid!4v1783221689195!5m2!1sid!2sid"
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        allowFullScreen={true}
                        loading="lazy"
                        referrerPolicy="strict-origin-when-cross-origin"
                        title="Chatbot Bandy Gym Map Location"
                    />
                </div>
            )}

            {/* Tampilkan Tombol Hubungi WhatsApp jika selesai streaming */}
            {hasWA && !isStreaming && (
                <a
                    href="https://wa.me/6285642864305?text=Halo%20Admin%20Bandy%20Gym%2C%20saya%20butuh%20bantuan..."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cb-wa-button"
                >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" style={{ marginRight: '8px', display: 'inline-block', verticalAlign: 'middle' }}>
                        <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.73-1.45L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.963C16.59 2.022 14.12 1 11.49 1H11.48C6.062 1 1.636 5.37 1.632 10.8c-.001 1.702.463 3.364 1.34 4.819l-.997 3.637 3.73-.967c1.472.84 3.05 1.284 4.667 1.285H10.428zM17.312 14.22c-.297-.15-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.568-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                    </svg>
                    Hubungi Admin via WhatsApp
                </a>
            )}
        </div>
    );
};

/* ─── Main ChatBot Component ────────────────────────────── */
const ChatBot: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>(() => {
        try {
            const saved = sessionStorage.getItem('bandygym_chat');
            if (saved) {
                const parsed = JSON.parse(saved);
                if (Array.isArray(parsed) && parsed.length > 0) return parsed;
            }
        } catch { /* ignore */ }
        return [INIT_MSG];
    });
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showSugg, setShowSugg] = useState(() => {
        try {
            const saved = sessionStorage.getItem('bandygym_chat');
            if (saved) {
                const parsed = JSON.parse(saved);
                return !Array.isArray(parsed) || parsed.length <= 1;
            }
        } catch { /* ignore */ }
        return true;
    });

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);
    const abortRef = useRef<AbortController | null>(null);

    const scrollToBottom = useCallback(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, []);

    useEffect(() => { scrollToBottom(); }, [messages, scrollToBottom]);

    /* Persist to sessionStorage */
    useEffect(() => {
        try {
            const toSave = messages.filter(m => !m.streaming);
            sessionStorage.setItem('bandygym_chat', JSON.stringify(toSave));
        } catch { /* ignore */ }
    }, [messages]);

    /* Auto-focus on open */
    useEffect(() => {
        if (isOpen) setTimeout(() => inputRef.current?.focus(), 120);
    }, [isOpen]);

    /* Escape to close */
    useEffect(() => {
        const handler = (e: KeyboardEvent) => { if (e.key === 'Escape' && isOpen) setIsOpen(false); };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [isOpen]);

    /* ── Send message dengan streaming ──────────────────── */
    const sendMessage = useCallback(async (text: string) => {
        if (!text.trim() || isLoading) return;


        const userMsg: Message = { id: uid(), role: 'user', text: text.trim(), ts: nowTime() };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsLoading(true);
        setShowSugg(false);

        const botId = uid();
        setMessages(prev => [...prev, { id: botId, role: 'assistant', text: '', ts: nowTime(), streaming: true }]);

        const history = [...messages, userMsg]
            .filter(m => m.id !== 'init')
            .map(m => ({ role: m.role as 'user' | 'assistant', content: m.text }));

        try {
            const controller = new AbortController();
            abortRef.current = controller;
            const timeoutId = setTimeout(() => controller.abort(), 30000);

            // Ambil token CSRF dari meta tag Laravel
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';

            const response = await fetch('/chatbot/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                },
                body: JSON.stringify({
                    messages: history
                }),
                signal: controller.signal,
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                let errorMessage = `Error ${response.status}`;
                try {
                    const errBody = await response.json();
                    errorMessage = errBody?.error?.message || errorMessage;
                } catch { /* ignore */ }
                if (response.status === 401) errorMessage = 'API key tidak valid. Hubungi admin.';
                else if (response.status === 429) errorMessage = 'Terlalu banyak permintaan. Coba lagi sebentar.';
                throw new Error(errorMessage);
            }

            const reader = response.body!.getReader();
            const decoder = new TextDecoder('utf-8');
            let accumulated = '';

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });
                const lines = chunk.split('\n').filter(line => line.startsWith('data: '));

                for (const line of lines) {
                    const data = line.replace('data: ', '').trim();
                    if (data === '[DONE]') continue;
                    try {
                        const parsed = JSON.parse(data);
                        const content = parsed.choices?.[0]?.delta?.content;
                        if (content) {
                            accumulated += content;
                            setMessages(prev => prev.map(m =>
                                m.id === botId ? { ...m, text: accumulated, streaming: true } : m
                            ));
                        }
                    } catch { /* ignore parse errors */ }
                }
            }

            setMessages(prev => prev.map(m =>
                m.id === botId
                    ? { ...m, streaming: false, text: accumulated || 'Maaf, saya tidak bisa memproses permintaan itu. Silakan coba lagi.' }
                    : m
            ));

        } catch (err: any) {
            if (err.name === 'AbortError') {
                setMessages(prev => prev.map(m =>
                    m.id === botId ? { ...m, streaming: false, text: '⏱️ Request timeout. Silakan coba lagi.' } : m
                ));
            } else {
                setMessages(prev => prev.map(m =>
                    m.id === botId ? { ...m, streaming: false, text: `⚠️ ${err.message || 'Terjadi kesalahan. Silakan coba lagi.'}` } : m
                ));
            }
        } finally {
            setIsLoading(false);
            abortRef.current = null;
        }
    }, [messages, isLoading]);

    const handleSubmit = () => sendMessage(input);
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(); }
    };
    const handleStop = () => { abortRef.current?.abort(); setIsLoading(false); };

    return (
        <>
            {/* Attention Bubble */}
            {!isOpen && (
                <div className="cb-attention-bubble" onClick={() => setIsOpen(true)}>
                    <span className="cb-sparkle">✨</span>
                    <span>Tanya Asisten AI Bandy Gym</span>
                </div>
            )}

            {/* Toggle Button */}
            <button
                className={`cb-toggle${isOpen ? ' cb-toggle--open' : ''}`}
                onClick={() => setIsOpen(v => !v)}
                aria-label={isOpen ? 'Tutup chat' : 'Chat dengan Asisten Bandy Gym'}
                id="chatbot-toggle-btn"
            >
                <span className="cb-toggle-icon">
                    {isOpen ? <IconX /> : <img src={AI_LOGO} alt="AI" style={{ width: 52, height: 52, objectFit: 'contain' }} />}
                </span>
                {!isOpen && <span className="cb-toggle-dot" />}
            </button>

            {/* Chat Window */}
            {isOpen && (
                <div className="cb-window" role="dialog" aria-label="Chat Asisten Bandy Gym" id="chatbot-window">

                    {/* Header */}
                    <div className="cb-header">
                        <div className="cb-header-avatar">
                            <img src={AI_LOGO} alt="Asisten Bandy Gym" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                        </div>
                        <div className="cb-header-info">
                            <span className="cb-header-name">Asisten Bandy Gym</span>
                            <span className="cb-header-status">
                                <span className="cb-status-dot" />
                                AI Fitness Assistant
                            </span>
                        </div>
                        <button className="cb-close" onClick={() => setIsOpen(false)} aria-label="Tutup">
                            <IconChevronDown />
                        </button>
                    </div>

                    {/* Messages */}
                    <div className="cb-messages" id="chatbot-messages">
                        {messages.map(msg => (
                            <div key={msg.id} className={`cb-msg cb-msg--${msg.role}`}>
                                {msg.role === 'assistant' && (
                                    <div className="cb-msg-avatar" style={{ overflow: 'hidden', padding: 0 }}>
                                        <img src={AI_LOGO} alt="AI" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                                    </div>
                                )}
                                <div className="cb-msg-body">
                                    <div className="cb-msg-bubble">
                                        {msg.text ? (
                                            <MessageContent text={msg.text} isStreaming={msg.streaming} isError={msg.error} />
                                        ) : msg.streaming ? (
                                            <div className="cb-msg-bubble--typing">
                                                <span /><span /><span />
                                            </div>
                                        ) : (
                                            <span className="cb-msg-empty">…</span>
                                        )}
                                    </div>
                                    <span className="cb-msg-ts">{msg.ts}</span>
                                </div>
                                {msg.role === 'user' && (
                                    <div className="cb-msg-avatar cb-msg-avatar--user">
                                        <IconUser />
                                    </div>
                                )}
                            </div>
                        ))}

                        {/* Typing indicator (fallback) */}
                        {isLoading && !messages.some(m => m.streaming) && (
                            <div className="cb-msg cb-msg--assistant">
                                <div className="cb-msg-avatar" style={{ overflow: 'hidden', padding: 0 }}>
                                    <img src={AI_LOGO} alt="AI" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                                </div>
                                <div className="cb-msg-body">
                                    <div className="cb-msg-bubble cb-msg-bubble--typing">
                                        <span /><span /><span />
                                    </div>
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Suggestion Chips */}
                    {showSugg && messages.length <= 1 && (
                        <div className="cb-suggestions" id="chatbot-suggestions">
                            {SUGGESTIONS.map((s, idx) => (
                                <button
                                    key={idx}
                                    className="cb-chip"
                                    onClick={() => sendMessage(s)}
                                    disabled={isLoading}
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Input */}
                    <div className="cb-input-area" id="chatbot-input-area">
                        <textarea
                            ref={inputRef}
                            className="cb-textarea"
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Tanya seputar Bandy Gym…"
                            disabled={isLoading}
                            rows={1}
                            id="chatbot-textarea"
                        />
                        {isLoading ? (
                            <button className="cb-send cb-send--stop" onClick={handleStop} aria-label="Berhenti">
                                <IconX />
                            </button>
                        ) : (
                            <button
                                className="cb-send"
                                onClick={handleSubmit}
                                disabled={!input.trim()}
                                aria-label="Kirim"
                                id="chatbot-send-btn"
                            >
                                <IconSend />
                            </button>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="cb-footer">
                        <div className="cb-footer-icons">
                            <IconDumbbell />
                            <IconStar />
                            <IconZap />
                            <IconShield />
                        </div>
                        <span className="cb-footer-label">BANDY GYM · AI ASSISTANT</span>
                    </div>

                </div>
            )}
        </>
    );
};

export default ChatBot;
