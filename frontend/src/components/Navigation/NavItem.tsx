import React from 'react';
import {
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Typography,
  Chip,
} from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';

export interface NavItemProps {
  id: string;
  title: string;
  icon: React.ReactNode;
  path?: string;
  onClick?: () => void;
  level?: number;
  disabled?: boolean;
  badge?: string | number;
  children?: NavItemProps[];
  external?: boolean;
}

interface NavItemComponentProps {
  item: NavItemProps;
  level?: number;
  onClick?: (item: NavItemProps) => void;
}

const NavItem: React.FC<NavItemComponentProps> = ({ 
  item, 
  level = 0, 
  onClick 
}) => {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = item.path ? location.pathname === item.path : false;
  const itemLevel = level || item.level || 0;

  const handleClick = () => {
    if (item.disabled) return;
    
    if (onClick) {
      onClick(item);
    } else if (item.onClick) {
      item.onClick();
    } else if (item.path && !item.external) {
      navigate(item.path);
    } else if (item.path && item.external) {
      window.open(item.path, '_blank');
    }
  };

  return (
    <ListItem disablePadding sx={{ display: 'block' }}>
      <ListItemButton
        onClick={handleClick}
        disabled={item.disabled}
        sx={{
          minHeight: 44,
          px: 2.5,
          py: 1,
          ml: itemLevel * 2,
          borderRadius: 1,
          mx: 1,
          my: 0.25,
          position: 'relative',
          '&:hover': {
            backgroundColor: 'action.hover',
          },
          '&.Mui-selected': {
            backgroundColor: 'primary.main',
            color: 'primary.contrastText',
            '&:hover': {
              backgroundColor: 'primary.dark',
            },
            '& .MuiListItemIcon-root': {
              color: 'primary.contrastText',
            },
            '&::before': {
              content: '""',
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: 3,
              backgroundColor: 'primary.contrastText',
              borderRadius: '0 2px 2px 0',
            },
          },
          ...(isActive && {
            backgroundColor: 'primary.main',
            color: 'primary.contrastText',
            '&:hover': {
              backgroundColor: 'primary.dark',
            },
            '& .MuiListItemIcon-root': {
              color: 'primary.contrastText',
            },
            '&::before': {
              content: '""',
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: 3,
              backgroundColor: 'primary.contrastText',
              borderRadius: '0 2px 2px 0',
            },
          }),
        }}
        selected={isActive}
      >
        <ListItemIcon
          sx={{
            minWidth: 40,
            '& svg': {
              fontSize: 20,
            },
          }}
        >
          {item.icon}
        </ListItemIcon>
        
        <ListItemText
          primary={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: isActive ? 600 : 500,
                  fontSize: '0.875rem',
                }}
              >
                {item.title}
              </Typography>
              {item.badge && (
                <Chip
                  label={item.badge}
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    backgroundColor: isActive ? 'primary.contrastText' : 'primary.main',
                    color: isActive ? 'primary.main' : 'primary.contrastText',
                  }}
                />
              )}
            </Box>
          }
          sx={{
            '& .MuiListItemText-primary': {
              fontSize: '0.875rem',
            },
          }}
        />
      </ListItemButton>
    </ListItem>
  );
};

export default NavItem;