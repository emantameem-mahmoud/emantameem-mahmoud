
import React, { useState, useEffect, useRef } from 'react';
import { Message, Role } from './types';
import { generateReply } from './services/chatService';
import { QUICK_REPLIES } from './constants';
import ChatHeader from './components/ChatHeader';
import MessageList from './components/MessageList';
import QuickReplies from './components/QuickReplies';
import ChatInput from './components/ChatInput';
import HelpModal from './components/HelpModal';
import PDFInvitation from './components/PDFInvitation';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: 'bot',
      text: 'أهلاً بك في خدمة المساعد الإداري للمدرسة. كيف يمكنني مساعدتك اليوم؟',
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [isEmployeeMode, setIsEmployeeMode] = useState(false);
  const [showEmployeeToggle, setShowEmployeeToggle] = useState(false);
  const [isAwaitingEmployeeReply, setIsAwaitingEmployeeReply] = useState(false);

  const addMessage = (text: string, role: Role) => {
    const newMessage: Message = {
      id: Date.now(),
      role,
      text,
    };
    setMessages((prevMessages) => [...prevMessages, newMessage]);
  };
  
  const handleToggleEmployeeMode = () => {
    setIsEmployeeMode(prev => !prev);
    setIsAwaitingEmployeeReply(false); // Reset turn state on mode change
  };

  const triggerBotReply = async (userMessage: string) => {
    setIsLoading(true);
    try {
      const reply = await generateReply(userMessage);
      addMessage(reply, 'bot');
    } catch (error) {
      console.error("Failed to get reply:", error);
      addMessage("عفواً، حدث خطأ ما. يرجى المحاولة لاحقاً.", 'bot');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (messageText: string) => {
    const trimmedText = messageText.trim();
    if (!trimmedText) return;

    if (trimmedText === '/admin') {
      setShowEmployeeToggle(true);
      setInputValue('');
      return;
    }

    if (isEmployeeMode) {
      if (isAwaitingEmployeeReply) { // Employee's turn to reply
        addMessage(trimmedText, 'employee');
        setIsAwaitingEmployeeReply(false); // Switch back to user's turn
      } else { // User's turn to ask
        addMessage(trimmedText, 'user');
        setIsAwaitingEmployeeReply(true); // Switch to employee's turn
      }
      setInputValue('');
    } else { // AI Mode
      addMessage(trimmedText, 'user');
      setInputValue('');
      await triggerBotReply(trimmedText);
    }
  };

  const handleQuickReplyClick = (text: string) => {
    // A quick reply should always be from a user to the bot.
    if (isEmployeeMode) {
      setIsEmployeeMode(false);
      setIsAwaitingEmployeeReply(false);
    }
    addMessage(text, 'user');
    triggerBotReply(text);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 font-sans p-4">
      <div style={{ position: 'absolute', left: '-9999px', top: 0 }}>
        <PDFInvitation />
      </div>
      <HelpModal isOpen={isHelpModalOpen} onClose={() => setIsHelpModalOpen(false)} />
      <div className="w-full max-w-2xl h-[90vh] flex flex-col bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-200">
        <ChatHeader 
          onHelpClick={() => setIsHelpModalOpen(true)}
          isEmployeeMode={isEmployeeMode}
          onToggleEmployeeMode={handleToggleEmployeeMode}
          showToggle={showEmployeeToggle}
        />
        <MessageList messages={messages} isLoading={isLoading} />
        <QuickReplies
          replies={QUICK_REPLIES}
          onQuickReplyClick={handleQuickReplyClick}
        />
        <ChatInput
          inputValue={inputValue}
          onInputChange={(e) => setInputValue(e.target.value)}
          onSendMessage={() => handleSendMessage(inputValue)}
          isEmployeeMode={isEmployeeMode}
          isAwaitingEmployeeReply={isAwaitingEmployeeReply}
        />
      </div>
    </div>
  );
};

export default App;
