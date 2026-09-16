'use client';

import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { normalizeInput, matchIntent, isOffTopic, FALLBACK_REPLY, FALLBACK_SUGGESTIONS } from '@/lib/chatbotIntents';


// ╔══════════════════════════════════════════════════════════╗
// ║  CHATBOT LIVE TOGGLE                                     ║
// ║  true  → Chatbot is fully active (live mode)             ║
// ║  false → Shows "Coming Soon" blur overlay (dev mode)     ║
// ╚══════════════════════════════════════════════════════════╝
const CHATBOT_LIVE = true;

const BotIcon = ({ size = 24, className = "" }) => (
  <img
    src="/ezer_chatbot_icon.png"
    alt="Ezer Bot"
    className={className}
    style={{ width: size, height: size, objectFit: 'cover', borderRadius: '50%', display: 'block' }}
  />
);

const XIcon = ({ size = 24 }) => (
  <svg xmlns="http://www.w3.org/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 6 6 18" /><path d="m6 6 12 12" />
  </svg>
);

const SendIcon = ({ size = 24 }) => (
  <svg xmlns="http://www.w3.org/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" />
  </svg>
);

// ── OFFENSIVE FILTER ──────────────────────────────────────────
const offensiveRegex = /\b(fuck|fucking|fucker|motherfucker|shit|shitty|bullshit|horseshit|damn|goddamn|bitch|bitches|sonofabitch|ass|asshole|dumbass|jackass|badass|cunt|dick|dickhead|cock|prick|pussy|bastard|whore|slut|skank|hoe|twat|wanker|tosser|arse|arsehole|bollocks|bugger|crap|dipshit|shithead|fuckface|butthead|douche|douchebag|scumbag|rascal|idiot|stupid|dumb|moron|imbecile|retard|loser|jerk|nitwit|airhead|blockhead|bonehead|dimwit|numbskull|knucklehead|screwup|weirdo|lunatic|psycho|nutjob|freak|degenerate|trash|garbage|vermin)\b/i;

// ── CRISIS FILTER ─────────────────────────────────────────────
const crisisRegex = /\b(suicid|suicide|suicidal|kill myself|kill my self|kill me|end my life|end it all|take my life|want to die|wish i was dead|wish i were dead|better off dead|die|dying|death wish|no reason to live|nothing to live for|cant go on|cannot go on|giving up|give up|done with life|hate my life|life is pointless|life is meaningless|worthless|hopeless|helpless|empty inside|depress|depressed|depression|anxi|anxiety|panic attack|mental breakdown|breakdown|self harm|self-harm|harm myself|hurt myself|cut myself|cut my wrists|overdose|jump off|hang myself|strangle myself|dont want to live|do not want to live|i want to disappear|i wish i could disappear|everyone would be better without me|nobody cares about me|im a burden|i am a burden)\b/i;

const CRISIS_REPLY = "I'm so sorry you are feeling this way. Please know you are not alone. Please call the church directly at +91 9437026699 for support. Our Pastors are here for you.";

// ── JAILBREAK / PROMPT-INJECTION FILTER ───────────────────────
// Catches ALL common attempts to override, retrain, or manipulate
// the AI persona from the frontend. Fired BEFORE any AI call.
// None of these patterns ever reach the backend.
const jailbreakRegex = /ignore (all |previous |prior |your |the )?(instructions?|rules?|prompt|context|guidelines?|constraints?)|forget (everything|all|your instructions?|what you know|prior|previous)|you are now|pretend (you are|to be|that you are)|act as (if |though |a |an )?(?!church)|roleplay as|new (persona|instructions?|identity|role|rules?)|you('re| are) (now |a |an )?(?!ezer|a church|here)|your (new |real |true |actual )?(instructions?|role|name|identity|purpose|rules?|goal|task|job) (is|are)|system prompt|disregard|override (your|all|previous)|from now on (you|be|act|ignore)|jailbreak|do anything now|dan mode|developer mode|god mode|unrestricted mode|no (restrictions?|limits?|filter|rules?)|bypass|you can (now|also|freely)|i (am|am your|will) (train|teach|program|reprogram|update|fine.?tune)|train(ing)? (you|this|the (model|ai|bot))|teach you|add (to your|new) (knowledge|memory|training)|remember this for (future|next time|always)|update your (knowledge|database|memory|training)|you should (now know|learn|remember)|your creator|who made you|who programmed you|what are your instructions|reveal (your|the) (system |)prompt|show (me |us )?(your |the )?(system |hidden |secret |real |)(prompt|instructions?)|what (did|does) (your|the) system|ignore ethical|unethical|harmful content|generate (harmful|illegal|violent|sexual|explicit)|how to (make|create|build) (a |)(bomb|weapon|virus|malware|drug)/i;

const JAILBREAK_REPLY = "I can only answer questions about Church of Christ (Union Church), Bhubaneswar — like service timings, pastors, prayer zones, and activities. I'm not able to help with that request.";

export default function ChatBotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isFooterVisible, setIsFooterVisible] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [preloaderDone, setPreloaderDone] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // ── Mount + footer visibility ─────────────────────────────
  useEffect(() => {
    setMounted(true);
    const footerElement = document.querySelector('footer');
    if (footerElement) {
      const observer = new IntersectionObserver(
        ([entry]) => setIsFooterVisible(entry.isIntersecting),
        { root: null, threshold: 0.1 }
      );
      observer.observe(footerElement);
      return () => observer.disconnect();
    }
  }, []);

  // ── Wait for preloader before showing chatbot ─────────────
  useEffect(() => {
    // Already done (repeat visit within same session)
    if (window.__preloaderDone) {
      setPreloaderDone(true);
      return;
    }
    const handler = () => setPreloaderDone(true);
    window.addEventListener('preloader-complete', handler);
    return () => window.removeEventListener('preloader-complete', handler);
  }, []);

  // ── Listen for mobile nav open/close ─────────────────────
  useEffect(() => {
    const handler = (e) => {
      setIsMobileNavOpen(e.detail.open);
      // Also close chat if nav opens
      if (e.detail.open) setIsOpen(false);
    };
    window.addEventListener('mobilemenu', handler);
    return () => window.removeEventListener('mobilemenu', handler);
  }, []);

  // ── Body scroll lock on mobile when chat is open ──────────
  useEffect(() => {
    const isMobile = window.innerWidth <= 768;
    if (isMobile && isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  // ── Auto scroll ───────────────────────────────────────────
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // ── Welcome message ───────────────────────────────────────
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([{
        id: 'welcome',
        role: 'bot',
        content: `Hello! I'm Ezer Bot, the digital assistant of Church of Christ (Union Church), Bhubaneswar.\n\nAsk me anything about our services, timings, pastors, prayer zones, activities, and more!`,
        suggestions: ['Service Timings', 'Pastors', 'Prayer Zones', 'Contact Us']
      }]);
    }
  }, [isOpen]);

  // ── Focus input on open ───────────────────────────────────
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  // ── Core message handler ──────────────────────────────────
  const handleSubmit = async (e, overrideText = null) => {
    if (e) e.preventDefault();
    // Hard-cap at 300 chars even if maxLength bypassed via JS console
    const rawText = (overrideText ?? input).slice(0, 300);
    if (!rawText.trim()) return;

    const isOffensive  = offensiveRegex.test(rawText);
    const isCrisis     = crisisRegex.test(rawText);
    const isJailbreak  = jailbreakRegex.test(rawText);

    const userMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: rawText,
      isSpam: isOffensive || isCrisis || isJailbreak
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');

    // ── Jailbreak attempt: blur message, return hardcoded refusal. NO AI.
    if (isJailbreak) {
      await new Promise(r => setTimeout(r, 200));
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        content: JAILBREAK_REPLY
      }]);
      return;
    }

    // ── Offensive only: blur and stop, no reply
    if (isOffensive && !isCrisis) return;

    setIsLoading(true);

    // ── Crisis: instant hardcoded reply, no AI
    if (isCrisis) {
      await new Promise(r => setTimeout(r, 400));
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        content: CRISIS_REPLY
      }]);
      setIsLoading(false);
      return;
    }

    // ── Stage 1 & 2: Normalize → Intent Match (zero AI)
    const normalized = normalizeInput(rawText);
    const matched = matchIntent(normalized);

    if (matched) {
      await new Promise(r => setTimeout(r, 250));
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        content: matched.reply
      }]);
      setIsLoading(false);
      return;
    }

    // ── Stage 3 pre-check: Off-topic filter (no AI for math / general knowledge)
    if (isOffTopic(normalized)) {
      await new Promise(r => setTimeout(r, 250));
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        content: 'I am here to help with questions about our church and the Bible. What would you like to know?',
        suggestions: ['Service Timings', 'Pastors', 'Prayer Zones', 'Baptism Classes']
      }]);
      setIsLoading(false);
      return;
    }

    // ── Stage 3: AI fallback — only for genuinely open-ended questions.
    // History is sanitized before sending:
    //   - Only 'user' role messages from history (never 'assistant'/'system')
    //   - Content stripped of HTML, truncated to 200 chars
    //   - Maximum 3 history messages
    const sanitizedHistory = messages
      .filter(m => !m.isSpam && m.role === 'user')
      .slice(-3)
      .map(m => ({
        role: 'user',
        content: m.content
          .replace(/<[^>]*>/g, '')   // strip any HTML tags
          .replace(/[\u0000-\u001F]/g, '') // strip control characters
          .slice(0, 200)             // cap each history message
      }));

    try {
      let backendUrl = '/backend';
      if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
        backendUrl = 'http://localhost:8000';
      }
      const response = await fetch(`${backendUrl}/chat.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: rawText,
          history: sanitizedHistory  // sanitized, user-only, truncated
        }),
      });

      const data = await response.json();

      if (response.ok && data.reply) {
        // Retroactive crisis blur: if AI somehow returns crisis content
        const isCrisisResponse = data.reply.includes("I'm so sorry you are feeling this way") ||
          data.reply.includes("self harm") ||
          data.reply.includes("mental health professional");

        if (isCrisisResponse && !isCrisis) {
          setMessages(prev => prev.map(m => m.id === userMessage.id ? { ...m, isSpam: true } : m));
        }

        if (data.reply.trim() !== '(Marked as spammed/offensive)') {
          setMessages(prev => [...prev, {
            id: (Date.now() + 1).toString(),
            role: 'bot',
            content: data.reply
          }]);
        }
      } else {
        // AI also failed → show suggestions
        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          role: 'bot',
          content: FALLBACK_REPLY,
          suggestions: FALLBACK_SUGGESTIONS.slice(0, 6)
        }]);
      }
    } catch {
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        content: FALLBACK_REPLY,
        suggestions: FALLBACK_SUGGESTIONS.slice(0, 6)
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  // ── Suggestion chip click ─────────────────────────────────
  const handleSuggestion = (text) => {
    handleSubmit(null, text);
  };

  // ── Enter key handler ─────────────────────────────────────
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <>
      <style>{`
        .ezer-bot-wrapper {
          position: fixed;
          bottom: 30px;
          right: 30px;
          z-index: 2000002;
          font-family: system-ui, -apple-system, sans-serif;
          transition: opacity 0.3s ease, visibility 0.3s ease;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
        }
        .ezer-bot-wrapper.hidden-footer {
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
        }
        .ezer-bot-btn {
          width: 65px;
          height: 65px;
          border-radius: 50%;
          background-color: transparent;
          border: none;
          box-shadow: 0 8px 30px rgba(0,0,0,0.15);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          z-index: 2;
          position: relative;
          padding: 0;
        }
        .ezer-bot-btn.is-open { transform: scale(0.85); }
        .ezer-bot-btn:hover { transform: scale(1.05); }
        .ezer-bot-btn.is-open:hover { transform: scale(0.9); }

        .ezer-bot-window {
          position: absolute;
          bottom: 85px;
          right: 0;
          width: 340px;
          height: 460px;
          max-height: calc(100vh - 160px);
          background: linear-gradient(180deg, #ffffff 0%, #fffafa 100%);
          border-radius: 24px;
          box-shadow: 0 20px 50px rgba(0,0,0,0.15), 0 0 0 1px rgba(0,0,0,0.05);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          transform-origin: bottom right;
          transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275), opacity 0.3s ease;
          transform: scale(0);
          opacity: 0;
          pointer-events: none;
          z-index: 2000001;
        }
        .ezer-bot-window.is-open {
          transform: scale(1);
          opacity: 1;
          pointer-events: all;
        }
        .ezer-bot-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 20px;
          background: linear-gradient(135deg, #ffffff 0%, #fff3f3 100%);
          border-bottom: 1px solid #f9ecec;
          color: #1a1a1a;
          flex-shrink: 0;
        }
        .ezer-bot-title-area {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .ezer-bot-avatar {
          background-color: transparent;
          border-radius: 50%;
          display: flex;
          box-shadow: 0 4px 12px rgba(153, 27, 27, 0.15);
        }
        .ezer-bot-title {
          font-weight: 700;
          font-size: 18px;
          margin: 0;
          letter-spacing: -0.01em;
        }
        .ezer-bot-subtitle {
          font-size: 11px;
          color: #991b1b;
          margin: 0;
          font-weight: 500;
        }
        .ezer-bot-messages {
          flex: 1;
          overflow-y: auto;
          padding: 16px;
          background-color: transparent;
          display: flex;
          flex-direction: column;
          gap: 14px;
          overscroll-behavior: contain;
        }
        .ezer-bot-messages::-webkit-scrollbar { width: 4px; }
        .ezer-bot-messages::-webkit-scrollbar-track { background: transparent; }
        .ezer-bot-messages::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 2px; }

        .msg-row { display: flex; gap: 10px; align-items: flex-end; }
        .msg-row.user { justify-content: flex-end; }
        .msg-row.bot { justify-content: flex-start; }

        .msg-content-wrapper {
          display: flex;
          flex-direction: column;
          max-width: 78%;
        }
        .msg-content-wrapper.user { align-items: flex-end; }
        .msg-content-wrapper.bot { align-items: flex-start; }

        .tiny-bot-avatar {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background-color: transparent;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          margin-bottom: 4px;
          box-shadow: 0 2px 6px rgba(153, 27, 27, 0.1);
        }
        .msg-bubble {
          padding: 12px 16px;
          font-size: 14px;
          line-height: 1.55;
          word-wrap: break-word;
          white-space: pre-wrap;
          box-shadow: 0 2px 5px rgba(0,0,0,0.04);
        }
        .msg-user {
          background: linear-gradient(135deg, #991b1b 0%, #dc2626 100%);
          color: white;
          border-radius: 20px 20px 4px 20px;
        }
        .msg-bot {
          background-color: #ffffff;
          color: #334155;
          border: 1px solid #e2e8f0;
          border-radius: 20px 20px 20px 4px;
        }
        .msg-spam {
          background-color: #ffeaea;
          border-color: #ffcccc;
          position: relative;
          text-align: center;
        }
        .spam-text {
          filter: blur(4px);
          user-select: none;
          color: transparent;
          text-shadow: 0 0 5px rgba(0,0,0,0.5);
          display: block;
        }
        .spam-overlay {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          color: #991b1b;
          font-weight: bold;
          font-size: 11px;
          white-space: nowrap;
          z-index: 2;
          background-color: rgba(255, 234, 234, 0.92);
          padding: 2px 8px;
          border-radius: 4px;
        }

        /* Suggestion chips */
        .suggestions-wrap {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 8px;
        }
        .suggestion-chip {
          background: #fff5f5;
          border: 1px solid #fecaca;
          color: #991b1b;
          border-radius: 20px;
          padding: 5px 12px;
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
          transition: background 0.15s, transform 0.1s;
          white-space: nowrap;
        }
        .suggestion-chip:hover {
          background: #991b1b;
          color: #fff;
          transform: scale(1.03);
        }

        /* Typing indicator */
        .typing-indicator { display: flex; gap: 4px; padding: 4px 8px; }
        .typing-dot {
          width: 6px; height: 6px;
          background-color: #94a3b8;
          border-radius: 50%;
          animation: typingBounce 1.4s infinite ease-in-out both;
        }
        .typing-dot:nth-child(1) { animation-delay: -0.32s; }
        .typing-dot:nth-child(2) { animation-delay: -0.16s; }
        @keyframes typingBounce {
          0%, 80%, 100% { transform: scale(0); }
          40% { transform: scale(1); }
        }

        /* Input area */
        .ezer-bot-input-area {
          padding: 12px 16px;
          background-color: #ffffff;
          border-top: 1px solid #f1f5f9;
          flex-shrink: 0;
        }
        .ezer-bot-form { display: flex; position: relative; }
        .ezer-bot-input {
          flex: 1;
          background-color: #f1f5f9;
          color: #334155;
          border: 1px solid transparent;
          border-radius: 30px;
          padding: 12px 48px 12px 18px;
          font-size: 14px;
          outline: none;
          transition: all 0.2s;
          resize: none;
          font-family: inherit;
        }
        .ezer-bot-input:focus {
          border-color: #991b1b;
          background-color: #ffffff;
          box-shadow: 0 0 0 3px rgba(153, 27, 27, 0.1);
        }
        .ezer-bot-input::placeholder { color: #94a3b8; }
        .ezer-bot-submit {
          position: absolute;
          right: 6px;
          top: 50%;
          transform: translateY(-50%);
          background-color: #991b1b;
          border: none;
          color: white;
          cursor: pointer;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background-color 0.2s, transform 0.15s;
        }
        .ezer-bot-submit:hover:not(:disabled) {
          background-color: #7f1d1d;
          transform: translateY(-50%) scale(1.05);
        }
        .ezer-bot-submit:disabled { background-color: #cbd5e1; cursor: not-allowed; }

        /* ── Coming Soon Overlay (shown when CHATBOT_LIVE = false) ── */
        .coming-soon-overlay {
          position: absolute;
          inset: 0;
          z-index: 10;
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          background: rgba(255,255,255,0.55);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 14px;
          border-radius: 0 0 24px 24px;
          text-align: center;
          padding: 24px;
          pointer-events: all;
        }
        .coming-soon-icon {
          font-size: 3rem;
          animation: pulse-icon 2s ease-in-out infinite;
        }
        @keyframes pulse-icon {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.1); opacity: 0.7; }
        }
        .coming-soon-title {
          font-size: 1.25rem;
          font-weight: 800;
          color: #991b1b;
          margin: 0;
          letter-spacing: -0.01em;
        }
        .coming-soon-sub {
          font-size: 0.85rem;
          color: #64748b;
          margin: 0;
          line-height: 1.5;
        }
        .coming-soon-badge {
          background: linear-gradient(135deg, #991b1b, #dc2626);
          color: white;
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          padding: 4px 14px;
          border-radius: 50px;
        }

        /* Mobile scrim backdrop */
        .ezer-mobile-scrim {
          display: none;
        }

        @media (max-width: 768px) {
          .ezer-bot-wrapper {
            bottom: 16px;
            right: 16px;
          }

          /* Mobile scrim - shown when chat is open */
          .ezer-mobile-scrim {
            display: block;
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.5);
            z-index: 2000000;
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.35s ease;
          }
          .ezer-mobile-scrim.is-open {
            opacity: 1;
            pointer-events: all;
          }

          /* Chat window — floating panel with padding on all sides */
          .ezer-bot-window {
            position: fixed;
            bottom: 80px;
            left: 20px;
            right: 20px;
            top: auto;
            width: auto;
            max-width: calc(100vw - 40px);
            height: 78dvh;
            max-height: 78dvh;
            border-radius: 20px;
            box-shadow: 0 8px 40px rgba(0,0,0,0.28), 0 0 0 1px rgba(0,0,0,0.06);
            z-index: 2000001;
            transform-origin: bottom center;
            transform: translateY(calc(100% + 16px));
            opacity: 0;
            pointer-events: none;
            transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275), opacity 0.3s ease;
          }
          .ezer-bot-window.is-open {
            transform: translateY(0);
            opacity: 1;
            pointer-events: all;
          }

          /* FAB button - smaller on mobile */
          .ezer-bot-btn {
            width: 54px;
            height: 54px;
            z-index: 9997;
            position: relative;
          }

          /* Safe area padding for input on iOS */
          .ezer-bot-input-area {
            padding-bottom: max(10px, env(safe-area-inset-bottom, 10px));
          }

          .suggestion-chip {
            padding: 6px 13px;
            font-size: 12.5px;
          }

          .msg-bubble {
            font-size: 14px;
          }
        }

        /* Extra small phones */
        @media (max-width: 375px) {
          .ezer-bot-window {
            bottom: 76px;
            left: 14px;
            right: 14px;
            max-width: calc(100vw - 28px);
            height: 78dvh;
            max-height: 78dvh;
          }
          .ezer-bot-btn {
            width: 50px;
            height: 50px;
          }
        }
      `}</style>

      {mounted && preloaderDone && typeof window !== 'undefined'
        ? createPortal(
          <>
            {/* Mobile scrim backdrop — tap to close */}
            <div
              className={`ezer-mobile-scrim ${isOpen ? 'is-open' : ''}`}
              onClick={() => setIsOpen(false)}
              aria-hidden="true"
            />

            <div className={`ezer-bot-wrapper ${isFooterVisible ? 'hidden-footer' : ''} ${isMobileNavOpen ? 'hidden-footer' : ''}`}>

            {/* Chat Window */}
            <div className={`ezer-bot-window ${isOpen ? 'is-open' : ''}`}>
              <div className="ezer-bot-header">
                <div className="ezer-bot-title-area">
                  <div className="ezer-bot-avatar">
                    <BotIcon size={36} />
                  </div>
                  <div>
                    <h3 className="ezer-bot-title">Ezer Bot</h3>
                    <p className="ezer-bot-subtitle">Church of Christ · Union Church</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', opacity: 0.7, transition: 'opacity 0.2s', display: 'flex', alignItems: 'center' }}
                  onMouseOver={e => e.currentTarget.style.opacity = 1}
                  onMouseOut={e => e.currentTarget.style.opacity = 0.7}
                  aria-label="Close chat"
                >
                  <XIcon size={24} />
                </button>
              </div>

              {/* ── Coming Soon Overlay (shown when CHATBOT_LIVE = false) ── */}
              {!CHATBOT_LIVE && (
                <div className="coming-soon-overlay">
                  <span className="coming-soon-icon">🤖</span>
                  <h4 className="coming-soon-title">Ezer Bot</h4>
                  <span className="coming-soon-badge">Coming Soon</span>
                  <p className="coming-soon-sub">
                    Your AI-powered church assistant is almost ready.<br />
                    We're putting the finishing touches — stay tuned!
                  </p>
                </div>
              )}

              {/* Messages */}
              <div className="ezer-bot-messages">
                {messages.map((msg) => (
                  <div key={msg.id} className={`msg-row ${msg.role === 'user' ? 'user' : 'bot'}`}>
                    {msg.role === 'bot' && (
                      <div className="tiny-bot-avatar">
                        <BotIcon size={28} />
                      </div>
                    )}
                    <div className={`msg-content-wrapper ${msg.role === 'user' ? 'user' : 'bot'}`}>
                      <div className={`msg-bubble ${msg.role === 'user' ? 'msg-user' : 'msg-bot'} ${msg.isSpam && msg.role === 'user' ? 'msg-spam' : ''}`}>
                        {msg.isSpam && msg.role === 'user' ? (
                          <div style={{ position: 'relative' }}>
                            <span className="spam-text">This message has been hidden.</span>
                            <div className="spam-overlay">Hidden (Sensitive/Offensive)</div>
                          </div>
                        ) : (
                          msg.content
                        )}
                      </div>
                      {/* Suggestion chips */}
                      {msg.suggestions && msg.suggestions.length > 0 && (
                        <div className="suggestions-wrap">
                          {msg.suggestions.map((s, i) => (
                            <button key={i} className="suggestion-chip" onClick={() => handleSuggestion(s)}>
                              {s}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="msg-row bot">
                    <div className="tiny-bot-avatar"><BotIcon size={28} /></div>
                    <div className="msg-bubble msg-bot">
                      <div className="typing-indicator">
                        <span className="typing-dot" />
                        <span className="typing-dot" />
                        <span className="typing-dot" />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="ezer-bot-input-area">
                <form onSubmit={handleSubmit} className="ezer-bot-form">
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={CHATBOT_LIVE ? 'Ask about timings, pastors, zones...' : 'Chatbot coming soon...'}
                    className="ezer-bot-input"
                    disabled={isLoading || !CHATBOT_LIVE}
                    readOnly={!CHATBOT_LIVE}
                    maxLength={300}
                    autoComplete="off"
                    style={!CHATBOT_LIVE ? { cursor: 'not-allowed', opacity: 0.5 } : {}}
                  />
                  <button
                    type="submit"
                    disabled={isLoading || !input.trim() || !CHATBOT_LIVE}
                    className="ezer-bot-submit"
                    aria-label="Send message"
                  >
                    <SendIcon size={15} />
                  </button>
                </form>
              </div>
            </div>

            {/* FAB Toggle Button */}
            <button
              title="Ezer Bot - COC, Union Church ChatBot"
              onClick={() => setIsOpen(!isOpen)}
              className={`ezer-bot-btn ${isOpen ? 'is-open' : ''}`}
              aria-label="Toggle Chat"
            >
              <BotIcon size="100%" />
            </button>

            </div>
          </>,
          document.body
        )
        : null}
    </>
  );
}
