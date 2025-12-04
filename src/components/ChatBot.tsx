import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, ExternalLink } from 'lucide-react';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  image?: string;
}

interface ChatBotProps {
  onBack?: () => void;
}

interface MockResponse {
  text: string;
  image?: string;
}

// Mock data for question-answer pairs with images
const MOCK_RESPONSES: Record<string, MockResponse> = {
  'chciałbym odbyć staż w jakiejś łódzkiej firmie, najlepiej coś, co ma pozytywny wpływ na ludzi. masz coś aktualnego?': {
    text: 'Mam dla Ciebie idealny match! 🎯\n\nAktualnie rekrutuje SeniorApp – to znany łódzki startup, który stworzył aplikację pomagającą osobom starszym i ich opiekunom. To świetne miejsce, żeby zdobyć doświadczenie w IT i marketingu, robiąc jednocześnie coś dobrego. 💙\n\nSzczegóły oferty i formularz zgłoszeniowy znajdziesz tutaj: 👉 https://www.praktyki.lodz.pl/oferty/program-stazowy-w-seniorapp',
    image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&h=400&fit=crop&q=80',
  },
  
  'szukam wsparcia finansowego, ale nie łapię się na socjalne. interesuję się technologiami. czy jakaś firma w łodzi oferuje stypendia za wyniki?': {
    text: 'Trafiłeś idealnie! 🔥 Mamy w Łodzi firmy, które inwestują w talenty.\n\nKoniecznie sprawdź Program Stypendialny firmy MakoLab. To czołowy dostawca rozwiązań cyfrowych dla branży automotive i finance. Ich stypendium to świetna opcja, żeby zyskać niezależność finansową, a przy okazji wpisać do CV współpracę z topową marką technologiczną. 💡\n\nZobacz szczegóły i aplikuj póki nabór jest otwarty: 👉 https://mlodziwlodzi.pl/program-stypendialny-firmy-makolab-2/',
    image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=400&fit=crop&q=80',
  },
};

// Default response if no match found
const DEFAULT_RESPONSE: MockResponse = {
  text: 'Dziękuję za pytanie! 😊 Obecnie przetwarzam Twoje zapytanie i wkrótce wrócę z odpowiedzią. W międzyczasie możesz sprawdzić dostępne oferty w sekcjach: Nauka, Jedzenie, Wolontariat lub Kalendarz.',
};

export default function ChatBot({ onBack }: ChatBotProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Cześć! 👋 Jestem Twoim asystentem. Mogę pomóc Ci znaleźć staże, stypendia, miejsca do nauki i wiele więcej w Łodzi. O co chciałbyś zapytać?',
      sender: 'bot',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isThinking]);

  // Function to render text with clickable links
  const renderTextWithLinks = (text: string) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = text.split(urlRegex);
    
    return parts.map((part, index) => {
      // Check if part is a URL
      if (part.match(/^https?:\/\//)) {
        return (
          <a
            key={index}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline inline-flex items-center gap-1 hover:opacity-80 transition-opacity break-all"
            onClick={(e) => e.stopPropagation()}
          >
            {part}
            <ExternalLink className="w-3 h-3 inline flex-shrink-0" />
          </a>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  const findMatchingResponse = (question: string): MockResponse => {
    const normalizedQuestion = question.toLowerCase().trim();
    
    // Check for exact match
    if (MOCK_RESPONSES[normalizedQuestion]) {
      return MOCK_RESPONSES[normalizedQuestion];
    }
    
    // Check for partial matches (keywords)
    const keywords = normalizedQuestion.split(/\s+/);
    for (const [key, value] of Object.entries(MOCK_RESPONSES)) {
      const keyWords = key.split(/\s+/);
      const matchCount = keywords.filter(kw => keyWords.some(k => k.includes(kw) || kw.includes(k))).length;
      if (matchCount >= 3) {
        return value;
      }
    }
    
    return DEFAULT_RESPONSE;
  };

  const handleSend = async () => {
    if (!input.trim() || isThinking) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: input.trim(),
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsThinking(true);

    // Simulate thinking delay (1-2 seconds)
    const thinkingTime = Math.random() * 1000 + 1000;
    
    await new Promise((resolve) => setTimeout(resolve, thinkingTime));

    const response = findMatchingResponse(input.trim());
    const botResponse: Message = {
      id: (Date.now() + 1).toString(),
      text: response.text,
      sender: 'bot',
      timestamp: new Date(),
      image: response.image,
    };

    setIsThinking(false);
    setMessages((prev) => [...prev, botResponse]);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#f6f7fb]">
      {/* Header */}
      <div className="px-6 pt-12 pb-4 bg-white border-b border-gray-200">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <svg
                className="w-6 h-6 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>
          )}
          <div className="flex items-center gap-3 flex-1">
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-heading text-dark text-xl">Asystent</h1>
              <p className="font-body text-xs text-gray-500">Zawsze gotowy do pomocy</p>
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        <AnimatePresence>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className={`flex gap-3 ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {message.sender === 'bot' && (
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <Bot className="w-5 h-5 text-white" />
                </div>
              )}
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                  message.sender === 'user'
                    ? 'bg-primary text-white rounded-br-sm'
                    : 'bg-white text-dark rounded-bl-sm shadow-sm'
                }`}
              >
                {/* Image if present */}
                {message.image && message.sender === 'bot' && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mb-3 -mx-2 -mt-2 rounded-t-2xl overflow-hidden"
                  >
                    <img
                      src={message.image}
                      alt="Response image"
                      className="w-full h-48 object-cover"
                      onError={(e) => {
                        // Hide image on error
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </motion.div>
                )}
                
                <p className={`font-body text-sm whitespace-pre-wrap break-words ${
                  message.sender === 'user' ? 'text-white' : 'text-dark'
                }`}>
                  {message.sender === 'bot' ? renderTextWithLinks(message.text) : message.text}
                </p>
                <span
                  className={`text-xs mt-1 block ${
                    message.sender === 'user' ? 'text-white/70' : 'text-gray-400'
                  }`}
                >
                  {message.timestamp.toLocaleTimeString('pl-PL', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
              {message.sender === 'user' && (
                <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <User className="w-5 h-5 text-gray-600" />
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Thinking indicator */}
        <AnimatePresence>
          {isThinking && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex gap-3 justify-start"
            >
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div className="bg-white rounded-2xl rounded-bl-sm shadow-sm px-4 py-3">
                <div className="flex gap-1.5">
                  <motion.div
                    className="w-2 h-2 bg-gray-400 rounded-full"
                    animate={{
                      y: [0, -8, 0],
                    }}
                    transition={{
                      duration: 0.6,
                      repeat: Infinity,
                      delay: 0,
                    }}
                  />
                  <motion.div
                    className="w-2 h-2 bg-gray-400 rounded-full"
                    animate={{
                      y: [0, -8, 0],
                    }}
                    transition={{
                      duration: 0.6,
                      repeat: Infinity,
                      delay: 0.2,
                    }}
                  />
                  <motion.div
                    className="w-2 h-2 bg-gray-400 rounded-full"
                    animate={{
                      y: [0, -8, 0],
                    }}
                    transition={{
                      duration: 0.6,
                      repeat: Infinity,
                      delay: 0.4,
                    }}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="px-4 pb-6 pt-2 bg-white border-t border-gray-200">
        <div className="flex items-end gap-2">
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Napisz wiadomość..."
              className="w-full px-4 py-3 pr-12 bg-gray-100 rounded-full font-body text-sm text-dark placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:bg-white transition-all"
              disabled={isThinking}
            />
          </div>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleSend}
            disabled={!input.trim() || isThinking}
            className={`p-3 rounded-full flex-shrink-0 transition-colors ${
              input.trim() && !isThinking
                ? 'bg-primary text-white'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            <Send className="w-5 h-5" />
          </motion.button>
        </div>
      </div>
    </div>
  );
}

