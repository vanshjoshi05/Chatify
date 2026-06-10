import { Box, TextField, IconButton, Button, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import { useState } from 'react';
import axios from 'axios';
import { socket } from '../socket';

function MessageInput({ onSend, chatId, chats, loggedInUser }) {
  const [value, setValue] = useState('');

  //  Modal state
  const [open, setOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [deadline, setDeadline] = useState('');

  const handleSend = () => {
    if (value.trim()) {
      onSend(value);
      setValue('');
    }
  };

  //  OPEN MODAL
  const handleOpen = () => {
    setOpen(true);
  };

  //  CLOSE MODAL
  const handleClose = () => {
    setOpen(false);
    setTaskTitle('');
    setDeadline('');
  };

  // CREATE TASK
  const handleCreateTask = async () => {
    if (!taskTitle || !deadline) return;

    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const res = await axios.post(
        "http://localhost:5000/api/auth/tasks",
        {
          chatId,
          title: taskTitle,
          deadline
        },
        config
      );

      const chat = chats.find(c => c._id === chatId);

      const receiverId = chat.participants.find(
        p => String(p._id) !== String(loggedInUser.id)
      )._id;

      socket.emit("taskCreated", {
        task: res.data,
        receiverId
      });

      handleClose();

    } catch (err) {
      console.error("Task create error:", err);
    }
  };

  return (
    <>
      <Box display="flex" gap={2} alignItems="center">

        <TextField
          fullWidth
          variant="outlined"
          size="small"
          placeholder="Type a message"
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyPress={e => {
            if (e.key === 'Enter') handleSend();
          }}
        />

        <IconButton color="primary" onClick={handleSend}>
          <SendIcon />
        </IconButton>

        {/*  ASSIGN TASK BUTTON */}
        <Button variant="contained" onClick={handleOpen}>
          Assign Task
        </Button>
      </Box>

      {/*  MODAL */}
      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>Assign Task</DialogTitle>

        <DialogContent>
          <TextField
            fullWidth
            label="Task Title"
            margin="dense"
            value={taskTitle}
            onChange={(e) => setTaskTitle(e.target.value)}
          />

          <TextField
            fullWidth
            type="datetime-local"
            margin="dense"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
          />
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button variant="contained" onClick={handleCreateTask}>
            Create
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default MessageInput;
