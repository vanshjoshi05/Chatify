import { Box, Avatar, Typography } from '@mui/material';

function ChatItem({ chat, active, onClick }) {
  return (
    <Box
      onClick={onClick}
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 2,
        px: 2,
        py: 1,
        cursor: "pointer",
        bgcolor: active ? "grey.100" : "background.paper",
        borderBottom: 1,
        borderColor: "grey.200"
      }}
    >
      <Avatar src={chat.profilePic} />
      <Box flex={1}>
        <Typography fontWeight="bold">{chat.name}</Typography>
        <Typography variant="body2" color="text.secondary">{chat.lastMessage}</Typography>
      </Box>
      <Typography variant="caption" color="text.secondary">{chat.lastTime}</Typography>
    </Box>
  );
}

export default ChatItem;

