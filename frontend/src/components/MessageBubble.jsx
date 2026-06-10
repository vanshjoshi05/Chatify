import { Box, Typography } from '@mui/material';

function MessageBubble({ fromMe, text, time }) {
  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems={fromMe ? "flex-end" : "flex-start"}
      mb={2}
      px={2}
    >
      <Box
        px={2.5}
        py={1.5}
        sx={{
          maxWidth: 400,
          bgcolor: fromMe ? "#38b2ac" : "#f1f1f1",
          color: fromMe ? "#fff" : "#333",
          borderRadius: 3,
          boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
        }}
      >
        <Typography sx={{ fontSize: "1.05em", fontFamily: "'Open Sans',sans-serif" }}>{text}</Typography>
      </Box>
      {time && (
        <Typography
          variant="caption"
          color="text.secondary"
          mt={0.5}
          sx={{ fontSize: 11, fontFamily: "'Open Sans',sans-serif" }}
        >
          {time}
        </Typography>
      )}
    </Box>
  );
}

export default MessageBubble;
