import React, { useEffect, useRef, useState } from 'react'; // ✅ added useState
import { Box, Avatar, Typography, Button } from '@mui/material';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import axios from 'axios';
import { socket } from '../socket';

function ChatWindow({ contact, messages, tasks = [], chatId, chats, loggedInUser, onSendMessage }) {
  const messagesEndRef = useRef(null);

  //   (for auto refresh)
  const [currentTime, setCurrentTime] = useState(new Date());

  // AUTO UPDATE TIME
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 10000); // every 10 sec

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, tasks]);

  if (!contact) {
    return (
      <Box
        flex={1}
        display="flex"
        alignItems="center"
        justifyContent="center"
        sx={{ bgcolor: '#f5f5f5', color: '#222' }}
      >
        <Typography>Select a contact to start messaging</Typography>
      </Box>
    );
  }

  // COMPLETE TASK
  const handleCompleteTask = async (taskId) => {
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const res = await axios.put(
        `http://localhost:5000/api/auth/tasks/complete/${taskId}`,
        {},
        config
      );

      socket.emit("taskCompleted", {
        task: res.data,
      });

    } catch (err) {
      console.error("Complete task error:", err);
    }
  };

  return (
    <Box flex={1} display="flex" flexDirection="column" height="100vh" sx={{ bgcolor: '#f5f5f5', color: '#222' }}>
      
      {/* Contact Header */}
      <Box display="flex" alignItems="center" p={2} borderBottom={1} borderColor="grey.300" sx={{ bgcolor: '#e0e0e0' }}>
        <Avatar src={contact.profilePic} />
        <Typography variant="h6" ml={2} color="#222">
          {contact.name}
        </Typography>
      </Box>

      {/* TASK LIST */}
      {tasks.length > 0 && (
        <Box px={2} py={1}>
          {tasks.map((task) => {
            // ✅ USE currentTime INSTEAD OF new Date()
            const isOverdue = new Date(task.deadline) < currentTime;

            return (
              <Box key={task._id} mb={1}>
                <Typography
                  variant="body2"
                  color={isOverdue ? "error" : "textPrimary"}
                >
                  📌 <b>{task.title}</b> 
                  (Deadline: {new Date(task.deadline).toLocaleString()})
                </Typography>

                {isOverdue && (
                  <Typography variant="caption" color="error">
                    ⚠️ Overdue
                  </Typography>
                )}

                {String(task.assignedTo) === String(loggedInUser?.id) && (
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => handleCompleteTask(task._id)}
                  >
                    Complete
                  </Button>
                )}
              </Box>
            );
          })}
        </Box>
      )}

      {/* Messages */}
      <Box flex={1} px={2} py={2} overflow="auto" sx={{ bgcolor: 'transparent', color: '#222' }}>
        {messages.length === 0 ? (
          <Typography color="textSecondary" align="center" mt={2} sx={{ color: '#555' }}>
            No messages yet. Say hello!
          </Typography>
        ) : (
          messages.map((msg, idx) => (
            <MessageBubble
              key={idx}
              fromMe={msg.fromMe}
              text={msg.text}
              time={
                msg.time ||
                new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              }
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </Box>

      {/* Input */}
      <Box p={2} borderTop={1} borderColor="grey.300" sx={{ bgcolor: '#e0e0e0' }}>
        <MessageInput 
          onSend={onSendMessage}
          chatId={chatId}
          chats={chats}
          loggedInUser={loggedInUser}
        />
      </Box>

    </Box>
  );
}

export default ChatWindow;
