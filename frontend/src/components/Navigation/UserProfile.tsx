import {
  Box,
  Paper,
  Avatar,
  Typography,
} from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';

interface UserProfileProps {
  visible?: boolean;
  collapsed?: boolean;
}

const UserProfile = ({ 
  visible = true, 
  collapsed = false 
}: UserProfileProps) => {
  const { user } = useAuth();

  if (!visible || collapsed) {
    return null;
  }

  // Don't render if user is not loaded yet
  if (!user) {
    return null;
  }

  return (
    <Paper
      elevation={0}
      sx={{
        m: 2,
        p: 2,
        backgroundColor: 'background.paper',
        borderRadius: 2,
        border: 1,
        borderColor: 'divider',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Avatar
          sx={{
            width: 40,
            height: 40,
            backgroundColor: 'primary.main',
            fontSize: '1rem',
            fontWeight: 600,
          }}
        >
          {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="subtitle2"
            sx={{
              fontWeight: 600,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              color: 'text.primary',
            }}
          >
            {user?.name || 'User'}
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              display: 'block',
            }}
          >
            {user?.email || 'user@example.com'}
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
};

export default UserProfile;