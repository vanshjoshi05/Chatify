import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';
import { chats as mockChats } from '../mock/chats';

function ChatPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [chats, setChats] = useState(mockChats);
  
  const selectedChat = chats.find(chat => chat.id === id);

  const handleChatSelect = (chatId) => {
    navigate(`/chats/${chatId}`);
  };

  const handleSendMessage = (msgText) => {
    if (!selectedChat) return;
    const newChats = chats.map(chat =>
      chat.id === id
        ? {
            ...chat,
            messages: [...chat.messages, { fromMe: true, text: msgText, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]
          }
        : chat
    );
    setChats(newChats);
  };

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <Sidebar onChatSelect={handleChatSelect} selectedChatId={id} />
      <ChatWindow chat={selectedChat} onSendMessage={handleSendMessage} />
    </div>
  );
}

export default ChatPage;
