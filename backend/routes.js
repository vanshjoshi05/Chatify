const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('./user');
const router = express.Router();
const Chat = require('./Chat');

const Message = require('./Message');
const axios = require("axios");
const Task = require('./task');


// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, profilePic,preferredLanguage  } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = new User({ name, email, password: hashedPassword, profilePic, preferredLanguage });
    await user.save();
    res.status(201).json({ message: 'User registered' });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: '1h' });

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profilePic: user.profilePic,
        preferredLanguage: user.preferredLanguage,
        translationEnabled: user.translationEnabled
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// Auth middleware imported here
const authMiddleware = require('./auth');

// Contacts - Get all users except logged-in user
router.get('/contacts', authMiddleware, async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const users = await User.find({ _id: { $ne: userId } }).select('name email profilePic');
    res.json(users);
  } catch (err) {
    console.error('Contacts fetch error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Get all chats for the logged-in user
router.get('/chats', authMiddleware, async (req, res) => {
  try {
    const chats = await Chat.find({ participants: req.user.id })
      .populate('participants', 'name email profilePic')
      .sort('-updatedAt');
    res.json(chats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create a new chat 
router.post('/chats', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.body; // id of the other participant
    let chat = await Chat.findOne({
      participants: { $all: [req.user.id, userId], $size: 2 }
    });
    if (!chat) {
      chat = new Chat({ participants: [req.user.id, userId] });
      await chat.save();
    }
    res.json(chat);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Get messages for a chat
router.get('/messages/:chatId', authMiddleware, async (req, res) => {
  try {
    const messages = await Message.find({ chatId: req.params.chatId }).sort('createdAt');
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Send (create) a new message

router.post('/messages', authMiddleware, async (req, res) => {
  try {
    const { chatId, text } = req.body;

    const sender = await User.findById(req.user.id);

    let translations = {};

    try {
      if (sender.translationEnabled) {

        const chat = await Chat.findById(chatId);

        const receiverId = chat.participants.find(
          (id) => id.toString() !== req.user.id
        );

        const receiver = await User.findById(receiverId);

        const sourceLang = sender.preferredLanguage || "en";   
        const targetLang = receiver.preferredLanguage || "en"; 

        // console.log("Sender:", sourceLang);
        // console.log("Receiver:", targetLang);

        //  Prevent same language error
        if (sourceLang !== targetLang) {

          const response = await axios.get(
            `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sourceLang}|${targetLang}`
          );

          let translatedText = response.data?.responseData?.translatedText || "";

          if (response.data?.matches && response.data.matches.length > 0) {
            translatedText = response.data.matches[0].translation;
          }

          if (translatedText.trim() !== "") {
            translations[targetLang] = translatedText;
          }
        }
      }
    } catch (err) {
      console.error("Translation failed BUT continuing:", err.message);
    }

    // ALWAYS SAVE MESSAGE
    const message = new Message({
      chatId,
      senderId: req.user.id,
      text,
      translations
    });

    await message.save();

    await Chat.findByIdAndUpdate(chatId, {
      lastMessage: text,
      updatedAt: Date.now()
    });

    res.json(message);

  } catch (err) {
    console.error("MESSAGE SAVE ERROR:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// set language

router.put('/set-language', authMiddleware, async (req, res) => {
  try {
    const { language } = req.body;

    const user = await User.findById(req.user.id);

    user.preferredLanguage = language;
    await user.save();

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profilePic: user.profilePic,
        preferredLanguage: user.preferredLanguage,
        translationEnabled: user.translationEnabled
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// toggle button route
router.put('/toggle-translation', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    // toggle value
    user.translationEnabled = !user.translationEnabled;

    await user.save();

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profilePic: user.profilePic,
        preferredLanguage: user.preferredLanguage,
        translationEnabled: user.translationEnabled
      }
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


//create task 
router.post('/tasks', authMiddleware, async (req, res) => {
  try {
    const { chatId, title, deadline } = req.body;

    const chat = await Chat.findById(chatId);

    //  SAME LOGIC AS MESSAGE
    const receiverId = chat.participants.find(
      (id) => id.toString() !== req.user.id
    );

    const task = new Task({
      chatId,
      title,
      deadline,
      assignedBy: req.user.id,
      assignedTo: receiverId
    });

    await task.save();

    res.json(task);
  } catch (err) {
    console.error("TASK CREATE ERROR:", err.message);
    res.status(500).json({ error: err.message });
  }
});


// get task 
router.get('/tasks/:chatId', authMiddleware, async (req, res) => {
  try {
    const tasks = await Task.find({
      chatId: req.params.chatId,
      status: 'pending'
    });

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//complete task 
router.put('/tasks/complete/:taskId', authMiddleware, async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);

    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    //  ONLY RECEIVER CAN COMPLETE
    if (task.assignedTo.toString() !== req.user.id) {
      return res.status(403).json({ error: "Not allowed" });
    }

    task.status = 'completed';
    await task.save();

    res.json(task);
  } catch (err) {
    console.error("TASK COMPLETE ERROR:", err.message);
    res.status(500).json({ error: err.message });
  }
});



module.exports = router;
