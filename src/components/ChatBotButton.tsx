import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';

export default function ChatBotButton() {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate('/chatbot');
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={handleClick}
      className="absolute bottom-24 right-6 z-40 bg-primary text-white p-4 rounded-full shadow-lg hover:shadow-xl transition-shadow"
      aria-label="Otwórz chatbota"
    >
      <MessageCircle className="w-6 h-6" />
    </motion.button>
  );
}

