import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#25D366',       // WhatsApp Green
      dark: '#075E54',       // Darker green
      contrastText: '#fff',
    },
    background: {
      default: '#ece5dd',    // WhatsApp background
      paper: '#ffffff',      // Paper-like backgrounds
    },
    text: {
      primary: '#000000',
      secondary: '#075E54',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  },
});

export default theme;
