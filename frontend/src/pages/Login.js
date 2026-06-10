import axios from 'axios';
import { useState } from 'react';
import { Box, TextField, Button, Typography, Paper } from '@mui/material';
import { useNavigate } from 'react-router-dom';

function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const navigate = useNavigate();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', form);
      localStorage.setItem('token', res.data.token);
      // Store the user info (adjust if backend sends user info differently)
      localStorage.setItem('chatifyUser', JSON.stringify(res.data.user));
      alert("Login successful");
      setForm({ email: '', password: '' });
      navigate('/');
    } catch (err) {
      alert(err.response?.data?.error || "Login failed");
    }
  };

  return (
    <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
      <Paper elevation={3} sx={{ p: 4, width: 350, borderRadius: 3, backgroundColor: 'background.paper' }}>
        <Typography variant="h5" color="primary" gutterBottom align="center">Login</Typography>
        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            label="Email"
            name="email"
            value={form.email}
            onChange={handleChange}
            type="email"
            required
            fullWidth
          />
          <TextField
            label="Password"
            name="password"
            value={form.password}
            onChange={handleChange}
            type="password"
            required
            fullWidth
          />
          <Button type="submit" variant="contained" color="primary" size="large">Login</Button>
        </Box>
      </Paper>
    </Box>
  );
}

export default Login;
