import React, { useState } from "react";
import {
  Box,
  List,
  ListItemButton,
  ListItemAvatar,
  Avatar,
  ListItemText,
  Typography,
  TextField,
} from "@mui/material";

function Sidebar({ user, contacts, selectedUserId, onChatSelect }) {
  const [searchTerm, setSearchTerm] = useState("");

  // Filter contacts based on search input (case insensitive)
  const filteredContacts = contacts.filter((contact) =>
    contact.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box
      sx={{
        width: 320,
        height: "100vh",
        bgcolor: "#2f2f2f",  // Dark grey
        color: "#ffffff",     // White text
        display: "flex",
        flexDirection: "column",
        borderRight: "1px solid #444",
      }}
    >
      {/* User info */}
      <Box
        p={2}
        display="flex"
        alignItems="center"
        sx={{
          bgcolor: "#3a3a3a",
          borderBottom: "1px solid #444",
        }}
      >
        <Avatar
          src={user.profilePic || ""}
          alt={user.name.charAt(0)}
          sx={{
            width: 40,
            height: 40,
            bgcolor: "#616161",
            mr: 2,
            fontSize: 28,
            color: "#fff",
          }}
        />
        <Typography variant="h6" color="inherit" fontWeight="medium" noWrap>
          {user.name}
        </Typography>
      </Box>

      {/* Search contacts box */}
      <Box p={2} borderBottom="1px solid #444">
        <TextField
          variant="outlined"
          placeholder="Search contacts"
          size="small"
          fullWidth
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{
            backgroundColor: "#444444",
            borderRadius: 1,
            input: { color: "#fff" },
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: "#666",
            },
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: "#bbb",
            },
          }}
          InputLabelProps={{ style: { color: '#ccc' } }}
        />
      </Box>

      {/* Contacts list */}
      <Box flex={1} sx={{ overflowY: "auto" }}>
        <List disablePadding>
          {filteredContacts.length === 0 && (
            <Typography sx={{ p: 2 }} color="#bbb" align="center">
              No contacts found.
            </Typography>
          )}
          {filteredContacts.map((contact) => {
            const isSelected = contact._id === selectedUserId;
            return (
              <ListItemButton
                key={contact._id}
                selected={isSelected}
                onClick={() => onChatSelect(contact._id)}
                sx={{
                  px: 3,
                  py: 1,
                  bgcolor: isSelected ? "#555555" : "transparent",
                  color: isSelected ? "#fff" : "#ddd",
                  "&:hover": {
                    bgcolor: isSelected ? "#666666" : "#444444",
                  },
                  cursor: "pointer",
                }}
              >
                <ListItemAvatar>
                  <Avatar
                    src={contact.profilePic || ""}
                    alt={contact.name.charAt(0)}
                    sx={{
                      bgcolor: isSelected ? "#999999" : "#777777",
                      color: "#fff",
                    }}
                  />
                </ListItemAvatar>
                <ListItemText
                  primary={contact.name}
                  secondary={contact.email}
                  primaryTypographyProps={{ fontWeight: "medium", color: isSelected ? "#fff" : "#eee" }}
                  secondaryTypographyProps={{ fontSize: 12, noWrap: true, color: isSelected ? "#ddd" : "#aaa" }}
                />
              </ListItemButton>
            );
          })}
        </List>
      </Box>
    </Box>
  );
}

export default Sidebar;
