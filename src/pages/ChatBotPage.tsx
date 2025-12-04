import React from 'react';
import { useNavigate } from 'react-router-dom';
import MobileShell from '../components/MobileShell';
import ChatBot from '../components/ChatBot';

export default function ChatBotPage() {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <MobileShell>
      <ChatBot onBack={handleBack} />
    </MobileShell>
  );
}

