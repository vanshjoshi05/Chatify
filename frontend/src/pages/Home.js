import React, { useState, useEffect } from "react";
import { Box, Typography } from "@mui/material";
import Sidebar from "../components/Sidebar";
import ChatWindow from "../components/ChatWindow";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { socket } from "../socket";

function Home() {
  const navigate = useNavigate();
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [chats, setChats] = useState([]);
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [messages, setMessages] = useState({});
  const [tasks, setTasks] = useState({}); 

  // LOAD USER + CONNECT SOCKET
  useEffect(() => {
    const userJson = localStorage.getItem("chatifyUser");
    if (!userJson) {
      navigate("/login");
      return;
    }

    const user = JSON.parse(userJson);
    setLoggedInUser(user);

    socket.auth = { userId: user.id };
    socket.connect();

    socket.on("connect", () => {
      console.log("Socket connected:", socket.id);
      socket.emit("join", user.id);
    });

    return () => {
      socket.disconnect();
    };
  }, [navigate]);

  // REAL-TIME MESSAGE + TASK LISTENER
  useEffect(() => {
    if (!loggedInUser) return;

    socket.on("messageReceived", (data) => {
      const { chatId, text, senderId, time, translations } = data;

      setMessages((prev) => {
        const chatMessages = prev[chatId] || [];

        const fromMe = String(senderId) === String(loggedInUser.id);

        let displayText = text;

        if (!fromMe && translations) {
          const userLang = loggedInUser.preferredLanguage || "en";
          if (translations[userLang]) {
            displayText = translations[userLang];
          }
        }

        return {
          ...prev,
          [chatId]: [...chatMessages, { fromMe, text: displayText, time }],
        };
      });
    });

    //  TASK CREATED
    socket.on("taskCreated", (task) => {
      // console.log("TASK RECEIVED:", task);
      setTasks((prev) => {
        const chatTasks = prev[task.chatId] || [];
        return {
          ...prev,
          [task.chatId]: [task, ...chatTasks],
        };
      });
    });

    //  TASK COMPLETED
    socket.on("taskCompleted", (task) => {
      // console.log("TASK COMPLETED RECEIVED:", task);
      setTasks((prev) => {
        const chatTasks = prev[task.chatId] || [];
        return {
          ...prev,
          [task.chatId]: chatTasks.filter(t => t._id !== task._id),
        };
      });
    });

    // DEADLINE ALERT
    socket.on("taskDeadlineMissed", (task) => {
      alert("⚠️ Task not completed within deadline: " + task.title);
    });

    return () => {
      socket.off("messageReceived");
      socket.off("taskCreated");
      socket.off("taskCompleted");
      socket.off("taskDeadlineMissed");
    };
  }, [loggedInUser]);

  // FETCH CONTACTS + CHATS
  useEffect(() => {
    if (!loggedInUser) return;

    const fetchContacts = async () => {
      try {
        const token = localStorage.getItem("token");
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const res = await axios.get("http://localhost:5000/api/auth/contacts", config);
        setContacts(res.data);
      } catch (err) {
        console.error("Failed to fetch contacts:", err);
      }
    };

    const fetchChats = async () => {
      try {
        const token = localStorage.getItem("token");
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const res = await axios.get("http://localhost:5000/api/auth/chats", config);
        setChats(res.data);
        if (res.data.length > 0) setSelectedChatId(res.data[0]._id);
      } catch (err) {
        console.error("Failed to fetch chats:", err);
      }
    };

    fetchContacts();
    fetchChats();
  }, [loggedInUser]);

  // FETCH MESSAGES + TASKS
  useEffect(() => {
    if (!selectedChatId || !loggedInUser) return;

    //  MESSAGES 
    const fetchMessages = async () => {
      try {
        const token = localStorage.getItem("token");
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const res = await axios.get(
          `http://localhost:5000/api/auth/messages/${selectedChatId}`,
          config
        );

        const processedMessages = res.data.map((msg) => {
          const fromMe = String(msg.senderId) === String(loggedInUser.id);

          let displayText = msg.text;

          if (!fromMe && msg.translations) {
            const userLang = loggedInUser.preferredLanguage || "en";
            if (msg.translations[userLang]) {
              displayText = msg.translations[userLang];
            }
          }

          return {
            text: displayText,
            time: msg.createdAt
              ? new Date(msg.createdAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "",
            fromMe,
          };
        });

        setMessages((prev) => ({
          ...prev,
          [selectedChatId]: processedMessages,
        }));
      } catch (err) {
        console.error("Failed to fetch messages:", err);
      }
    };

    //  TASKS 
    const fetchTasks = async () => {
      try {
        const token = localStorage.getItem("token");
        const config = { headers: { Authorization: `Bearer ${token}` } };

        const res = await axios.get(
          `http://localhost:5000/api/auth/tasks/${selectedChatId}`,
          config
        );

        setTasks((prev) => ({
          ...prev,
          [selectedChatId]: res.data,
        }));
      } catch (err) {
        console.error("Failed to fetch tasks:", err);
      }
    };

    fetchMessages();
    fetchTasks();

  }, [selectedChatId, loggedInUser]);

  // SELECT CHAT
  const handleChatSelect = async (contactId) => {
    let chat = chats.find(
      (c) =>
        c.participants.length === 2 &&
        c.participants.some((p) => String(p._id) === String(contactId))
    );

    if (!chat) {
      try {
        const token = localStorage.getItem("token");
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const res = await axios.post(
          "http://localhost:5000/api/auth/chats",
          { userId: contactId },
          config
        );
        chat = res.data;
        setChats((prev) => [...prev, chat]);
      } catch (err) {
        console.error("Failed to create chat:", err);
        return;
      }
    }

    setSelectedChatId(chat._id);
  };

  // SEND MESSAGE (UNCHANGED)
  const handleSendMessage = async (text) => {
    if (!selectedChatId || !text.trim()) return;

    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const res = await axios.post(
        "http://localhost:5000/api/auth/messages",
        { chatId: selectedChatId, text },
        config
      );

      const chat = chats.find((c) => c._id === selectedChatId);

      const receiverId = chat.participants.find(
        (p) => String(p._id) !== String(loggedInUser.id)
      )._id;

      const time = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      socket.emit("sendMessage", {
        chatId: selectedChatId,
        receiverId,
        text,
        time,
        translations: res.data.translations,
        senderId: loggedInUser.id,
      });

      setMessages((prev) => {
        const chatMessages = prev[selectedChatId] || [];
        return {
          ...prev,
          [selectedChatId]: [...chatMessages, { fromMe: true, text, time }],
        };
      });
    } catch (err) {
      console.error("Failed to send message:", err);
    }
  };

  if (!loggedInUser) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="70vh">
        <Typography variant="h4">Loading...</Typography>
      </Box>
    );
  }

  const selectedChat = chats.find((chat) => chat._id === selectedChatId);

  const selectedContact =
    selectedChat?.participants.find(
      (p) => String(p._id) !== String(loggedInUser.id)
    ) || null;

  return (
    <Box display="flex" height="100vh">
      <Sidebar
        user={loggedInUser}
        contacts={contacts}
        selectedUserId={selectedContact?._id || null}
        onChatSelect={handleChatSelect}
      />
      <Box flex={1} display="flex" flexDirection="column">
        <ChatWindow
          contact={selectedContact}
          messages={messages[selectedChatId] || []}
          tasks={tasks[selectedChatId] || []} 
          chatId={selectedChatId} 
          chats={chats} 
          loggedInUser={loggedInUser} 
          onSendMessage={handleSendMessage}
        />
      </Box>
    </Box>
  );
}

export default Home;
