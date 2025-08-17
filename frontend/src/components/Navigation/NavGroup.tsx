import React, { useState } from 'react';
import {
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  Typography,
  Box,
  Divider,
} from '@mui/material';
import { ExpandLess, ExpandMore } from '@mui/icons-material';
import NavItem, { NavItemProps } from './NavItem';

export interface NavGroupProps {
  id: string;
  title?: string;
  type?: 'group' | 'collapse' | 'item';
  icon?: React.ReactNode;
  children?: NavItemProps[];
  divider?: boolean;
  level?: number;
  initialOpen?: boolean;
}

interface NavGroupComponentProps {
  item: NavGroupProps;
  level?: number;
}

const NavGroup: React.FC<NavGroupComponentProps> = ({ item, level = 0 }) => {
  const [open, setOpen] = useState(item.initialOpen || false);

  const handleToggle = () => {
    setOpen(!open);
  };

  if (item.type === 'group') {
    return (
      <>
        {item.divider && <Divider sx={{ my: 1 }} />}
        
        {item.title && (
          <ListItem sx={{ px: 2.5, py: 1 }}>
            <Typography
              variant="caption"
              sx={{
                color: 'text.disabled',
                fontWeight: 500,
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}
            >
              {item.title}
            </Typography>
          </ListItem>
        )}
        
        <List component="div" disablePadding>
          {item.children?.map((child) => {
            if (child.children && child.children.length > 0) {
              return (
                <NavGroup
                  key={child.id}
                  item={{
                    ...child,
                    type: 'collapse',
                    level: level + 1,
                  }}
                  level={level + 1}
                />
              );
            }
            return (
              <NavItem
                key={child.id}
                item={child}
                level={level + 1}
              />
            );
          })}
        </List>
      </>
    );
  }

  if (item.type === 'collapse') {
    return (
      <>
        <ListItem disablePadding sx={{ display: 'block' }}>
          <ListItemButton
            onClick={handleToggle}
            sx={{
              minHeight: 44,
              px: 2.5,
              py: 1,
              ml: level * 2,
              borderRadius: 1,
              mx: 1,
              my: 0.25,
              '&:hover': {
                backgroundColor: 'action.hover',
              },
            }}
          >
            {item.icon && (
              <ListItemIcon
                sx={{
                  minWidth: 40,
                  color: 'text.disabled',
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
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 400,
                    fontSize: '0.875rem',
                    color: 'text.disabled',
                  }}
                >
                  {item.title}
                </Typography>
              }
            />
            
            <Box sx={{ ml: 1, color: 'text.disabled' }}>
              {open ? <ExpandLess /> : <ExpandMore />}
            </Box>
          </ListItemButton>
        </ListItem>
        
        <Collapse in={open} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            {item.children?.map((child) => (
              <NavItem
                key={child.id}
                item={child}
                level={level + 1}
              />
            ))}
          </List>
        </Collapse>
      </>
    );
  }

  return (
    <NavItem
      item={item as NavItemProps}
      level={level}
    />
  );
};

export default NavGroup;