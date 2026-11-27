import { FormEvent, useState } from 'react';

type ChatMessage = {
  role: 'user' | 'assistant';
  text: string;
  time: string;
};

const initialMessages: ChatMessage[] = [
  {
    role: 'user',
    text: 'Create something that feels like light moving through glass.',
    time: '10:24',
  },
  {
    role: 'assistant',
    text: 'I shaped the scene around fluid glass ribbons, electric cyan light, and a subtle violet haze. The result is ready above.',
    time: '10:24',
  },
  {
    role: 'user',
    text: 'Make it feel more cinematic and add depth.',
    time: '10:25',
  },
  {
    role: 'assistant',
    text: 'Done — I deepened the shadows, added atmospheric bloom, and pushed the focal light toward the center.',
    time: '10:25',
  },
];

function SparklesIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.7c.48 4.1 2.7 6.31 6.8 6.8-4.1.48-6.32 2.7-6.8 6.8-.49-4.1-2.7-6.32-6.8-6.8 4.1-.49 6.31-2.7 6.8-6.8Z" />
      <path d="M19 15.1c.2 1.75 1.15 2.7 2.9 2.9-1.75.2-2.7 1.15-2.9 2.9-.2-1.75-1.15-2.7-2.9-2.9 1.75-.2 2.7-1.15 2.9-2.9Z" />
    </svg>
  );
}

function PaintIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m14.7 5.4 3.9 3.9M5.1 19l2.1-4.8L16.9 4.5a1.5 1.5 0 0 1 2.1 0l.5.5a1.5 1.5 0 0 1 0 2.1l-9.7 9.7L5.1 19Z" />
      <path d="m7.2 14.2 2.6 2.6" />
    </svg>
  );
}

function MicIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="8.2" y="3" width="7.6" height="12.2" rx="3.8" />
      <path d="M5.5 11.7a6.5 6.5 0 0 0 13 0M12 18.2V22M8.8 22h6.4" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m21 3-7.2 18-3.3-7.5L3 10.2 21 3Z" />
      <path d="m10.5 13.5 4.2-4.2" />
    </svg>
  );
}

export default function App() {
  const [messages, setMessages] = useState(initialMessages);
  const [message, setMessage] = useState('');
  const [prompt, setPrompt] = useState('');
  const [isListening, setIsListening] = useState(false);

  const sendMessage = (event: FormEvent) => {
    event.preventDefault();
    const text = message.trim();
    if (!text) return;

    setMessages((current) => [
      ...current,
      { role: 'user', text, time: 'Now' },
      {
        role: 'assistant',
        text: 'I’m on it. I’ll keep the same luminous visual language while refining the concept.',
        time: 'Now',
      },
    ]);
    setMessage('');
  };

  const submitPrompt = (event: FormEvent) => {
    event.preventDefault();
    const text = prompt.trim();
    if (!text) return;
    setMessages((current) => [
      ...current,
      { role: 'user', text: `Generate: ${text}`, time: 'Now' },
      {
        role: 'assistant',
        text: 'Prompt received. I’ve translated it into a vivid, cinematic composition.',
        time: 'Now',
      },
    ]);
    setPrompt('');
  };

  return (
    <main className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <section className="studio" aria-label="AI Image and Chat Studio">
        <header className="header-bar">
          <div className="brand-lockup">
            <span className="brand-mark"><SparklesIcon /></span>
            <div>
              <p className="eyebrow">CREATIVE WORKSPACE</p>
              <h1>AI Image <span>&amp;</span> Chat Studio</h1>
            </div>
          </div>
          <button className="avatar" type="button" aria-label="Open profile">
            <span>AV</span>
            <i />
          </button>
        </header>

        <div className="image-section">
          <div className="image-frame">
            <img
              src="/assets/ai-studio-art.png"
              alt="Abstract blue and violet light flowing through glass forms"
            />
            <div className="image-shade" />
            <div className="image-meta">
              <span>Latest generation</span>
              <strong>Luminous Drift</strong>
            </div>
          </div>
          <button className="paint-button" type="button" aria-label="Open Paint tools">
            <PaintIcon />
            <span>Paint</span>
          </button>
        </div>

        <form className="prompt-form" onSubmit={submitPrompt}>
          <span className="prompt-spark"><SparklesIcon /></span>
          <input
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="Enter an image generation prompt..."
            aria-label="Image generation prompt"
          />
          <button type="submit" aria-label="Generate image" disabled={!prompt.trim()}>
            Generate
          </button>
        </form>

        <section className="chat-panel" aria-labelledby="chat-title">
          <div className="chat-heading">
            <div>
              <span className="online-dot" />
              <h2 id="chat-title">Studio chat</h2>
            </div>
            <span>{messages.length} messages</span>
          </div>
          <div className="chat-scroll">
            {messages.map((item, index) => (
              <div className={`message-row ${item.role}`} key={`${item.time}-${index}`}>
                {item.role === 'assistant' && (
                  <span className="mini-avatar"><SparklesIcon /></span>
                )}
                <div className="message-wrap">
                  <div className="message-bubble">{item.text}</div>
                  <span className="message-time">{item.role === 'assistant' ? 'AI Studio' : 'You'} · {item.time}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <form className="composer" onSubmit={sendMessage}>
          <button
            className={`round-button mic-button ${isListening ? 'active' : ''}`}
            type="button"
            aria-label={isListening ? 'Stop listening' : 'Start voice input'}
            onClick={() => setIsListening((current) => !current)}
          >
            <MicIcon />
            <span className="button-tooltip">Mic</span>
          </button>
          <div className="message-input">
            <input
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder={isListening ? 'Listening…' : 'Message AI Studio...'}
              aria-label="Message box"
            />
            <span>⌘↵</span>
          </div>
          <button
            className="round-button send-button"
            type="submit"
            aria-label="Send message"
            disabled={!message.trim()}
          >
            <SendIcon />
            <span className="button-tooltip">Send</span>
          </button>
        </form>
      </section>
    </main>
  );
}
