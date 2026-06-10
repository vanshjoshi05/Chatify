import axios from 'axios';
import { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Paper,
  Select,
  MenuItem
} from '@mui/material';

function Register() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    profilePic: '',
    preferredLanguage: 'en' 
  });

  const handleChange = e =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/auth/register', form);
      alert("Registered! Now login.");
      setForm({
        name: '',
        email: '',
        password: '',
        profilePic: '',
        preferredLanguage: 'en' 
      });
    } catch (err) {
      alert(err.response?.data?.error || "Registration failed");
    }
  };

  return (
    <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
      <Paper elevation={3} sx={{ p: 4, width: 350, borderRadius: 3, backgroundColor: 'background.paper' }}>
        <Typography variant="h5" color="primary" gutterBottom align="center">
          Register
        </Typography>

        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>

          <TextField
            label="Name"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            fullWidth
          />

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

          <TextField
            label="Profile Pic URL"
            name="profilePic"
            value={form.profilePic}
            onChange={handleChange}
            fullWidth
          />

        
          <Select
            name="preferredLanguage"
            value={form.preferredLanguage}
            onChange={handleChange}
            fullWidth
            size="small"
          >
            <MenuItem value="en">English</MenuItem>
            <MenuItem value="hi">Hindi</MenuItem>
            <MenuItem value="fr">French</MenuItem>
            <MenuItem value="es">Spanish</MenuItem>
            <MenuItem value="de">German</MenuItem>
            <MenuItem value="zh">Chinese</MenuItem>
            <MenuItem value="ar">Arabic</MenuItem>
            <MenuItem value="ru">Russian</MenuItem>
            <MenuItem value="ja">Japanese</MenuItem>
          </Select>

          <Button type="submit" variant="contained" color="primary" size="large">
            Register
          </Button>

        </Box>
      </Paper>
    </Box>
  );
}

export default Register;
