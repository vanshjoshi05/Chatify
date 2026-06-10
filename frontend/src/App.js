import React, {useState}from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline, Box, AppBar, Toolbar, Typography, Button } from '@mui/material';
import Register from './pages/Register';
import Login from './pages/Login';
import Home from './pages/Home';
import theme from './theme';
import axios from "axios";
function App() {
  const [user, setUser] = useState(() => {
  const stored = localStorage.getItem("chatifyUser");
  return stored ? JSON.parse(stored) : null;
  });

  const handleToggle = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.put(
        "http://localhost:5000/api/auth/toggle-translation",
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      
      localStorage.setItem("chatifyUser", JSON.stringify(res.data.user));

      
      setUser(res.data.user);

    } catch (err) {
      console.error("Toggle failed:", err);
    }
  };
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <AppBar position="static" color="primary">
          <Toolbar>
            <Typography variant="h6" sx={{ flexGrow: 1 }}>
              Chatify
            </Typography>
            <Button color="inherit" component={Link} to="/">Home</Button>
            <Button color="inherit" component={Link} to="/register">Register</Button>
            <Button color="inherit" component={Link} to="/login">Login</Button>
              {user && (
                <Button
                variant="contained"
                size="small"
                color={user.translationEnabled ? "success" : "secondary"}
                onClick={handleToggle}
                sx={{ ml: 2 }}
              >
              {user.translationEnabled ? "🌍 ON" : "🌍 OFF"}
              </Button>)}
          </Toolbar>
        </AppBar>
        <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', p: 3 }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            {/* Redirect any unknown path to home */}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Box>
      </Router>
    </ThemeProvider>
  );
}

export default App;
