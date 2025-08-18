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
  icon?: React.ReactNode;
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

const NavItem = ({ 
  item, 
  level = 0, 
  onClick 
}: NavItemComponentProps) => {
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
          ml: itemLevel > 1 ? (itemLevel - 1) * 2 : 0,
          borderRadius: 1,
          mx: 1,
          my: 0.25,
          position: 'relative',
          '&:hover': {
            backgroundColor: 'action.hover',
          },
          '&.Mui-selected': {
            backgroundColor: 'rgba(22, 119, 255, 0.08)',
            color: 'rgb(22, 119, 255)',
            '&:hover': {
              backgroundColor: 'rgba(22, 119, 255, 0.12)',
            },
            '& .MuiListItemIcon-root': {
              color: 'rgb(22, 119, 255)',
            },
            '&::before': {
              content: '""',
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: 3,
              backgroundColor: 'rgb(22, 119, 255)',
              borderRadius: '0 2px 2px 0',
            },
          },
          ...(isActive && {
            backgroundColor: 'rgba(22, 119, 255, 0.08)',
            color: 'rgb(22, 119, 255)',
            '&:hover': {
              backgroundColor: 'rgba(22, 119, 255, 0.12)',
            },
            '& .MuiListItemIcon-root': {
              color: 'rgb(22, 119, 255)',
            },
            '&::before': {
              content: '""',
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: 3,
              backgroundColor: 'rgb(22, 119, 255)',
              borderRadius: '0 2px 2px 0',
            },
          }),
        }}
        selected={isActive}
      >
        {itemLevel === 0 && item.icon && (
          <ListItemIcon
            sx={{
              minWidth: 40,
              color: isActive ? 'rgb(22, 119, 255)' : 'text.disabled',
              '& svg': {
                fontSize: 20,
              },
            }}
          >
            {item.icon}
          </ListItemIcon>
        )}
        
        <ListItemText
          primary={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, pl: itemLevel === 1 ? 5 : 0 }}>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 400,
                  fontSize: '0.875rem',
                  color: isActive ? 'rgb(22, 119, 255)' : 'text.disabled',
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
                    backgroundColor: isActive ? 'white' : 'rgb(22, 119, 255)',
                    color: isActive ? 'rgb(22, 119, 255)' : 'white',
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