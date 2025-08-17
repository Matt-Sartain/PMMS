import React from 'react';
import {
  Box,
  Drawer,
  List,
  Typography,
  useTheme,
  Paper,
  Avatar,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Business as BusinessIcon,
  Apartment as ApartmentIcon,
  Assignment as AssignmentIcon,
  Build as BuildIcon,
  Payment as PaymentIcon,
  Message as MessageIcon,
  People as PeopleIcon,
  Settings as SettingsIcon,
  Analytics as AnalyticsIcon,
  Notifications as NotificationsIcon,
  Help as HelpIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import NavGroup, { NavGroupProps } from './NavGroup';
import { NavItemProps } from './NavItem';

const drawerWidth = 280;
const collapsedWidth = 70;

interface SidebarProps {
  open: boolean;
  onClose?: () => void;
  variant?: 'permanent' | 'temporary';
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

const menuConfig: NavGroupProps[] = [
  {
    id: 'dashboard-group',
    type: 'group',
    children: [
      {
        id: 'dashboard',
        title: 'Dashboard',
        icon: <DashboardIcon />,
        path: '/dashboard',
      },
      {
        id: 'analytics',
        title: 'Analytics',
        icon: <AnalyticsIcon />,
        path: '/analytics',
        badge: 'New',
      },
    ],
  },
  {
    id: 'management-group',
    title: 'Management',
    type: 'group',
    divider: true,
    children: [
      {
        id: 'properties',
        title: 'Properties',
        icon: <BusinessIcon />,
        path: '/properties',
      },
      {
        id: 'units',
        title: 'Units',
        icon: <ApartmentIcon />,
        path: '/units',
      },
      {
        id: 'leases',
        title: 'Leases',
        icon: <AssignmentIcon />,
        path: '/leases',
        badge: 3,
      },
      {
        id: 'work-orders',
        title: 'Work Orders',
        icon: <BuildIcon />,
        path: '/workorders',
        badge: 7,
      },
    ],
  },
  {
    id: 'financial-group',
    title: 'Financial',
    type: 'group',
    divider: true,
    children: [
      {
        id: 'payments',
        title: 'Payments',
        icon: <PaymentIcon />,
        path: '/payments',
      },
    ],
  },
  {
    id: 'communication-group',
    title: 'Communication',
    type: 'group',
    divider: true,
    children: [
      {
        id: 'messages',
        title: 'Messages',
        icon: <MessageIcon />,
        path: '/messages',
        badge: 12,
      },
      {
        id: 'notifications',
        title: 'Notifications',
        icon: <NotificationsIcon />,
        path: '/notifications',
      },
    ],
  },
  {
    id: 'system-group',
    title: 'System',
    type: 'group',
    divider: true,
    children: [
      {
        id: 'users',
        title: 'Users',
        icon: <PeopleIcon />,
        path: '/users',
      },
      {
        id: 'settings',
        title: 'Settings',
        icon: <SettingsIcon />,
        children: [
          {
            id: 'general-settings',
            title: 'General',
            icon: <SettingsIcon />,
            path: '/settings/general',
          },
          {
            id: 'security-settings',
            title: 'Security',
            icon: <SettingsIcon />,
            path: '/settings/security',
          },
          {
            id: 'integrations-settings',
            title: 'Integrations',
            icon: <SettingsIcon />,
            path: '/settings/integrations',
          },
        ],
      },
      {
        id: 'help',
        title: 'Help & Support',
        icon: <HelpIcon />,
        path: '/help',
      },
    ],
  },
];

const Sidebar: React.FC<SidebarProps> = ({
  open,
  onClose,
  variant = 'permanent',
  collapsed = false,
  onToggleCollapse,
}) => {
  const theme = useTheme();
  const { user } = useAuth();

  const currentWidth = collapsed ? collapsedWidth : drawerWidth;

  const drawerContent = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: theme.palette.mode === 'dark' ? 'grey.900' : 'grey.50',
      }}
    >
      {/* Header */}
      <Box
        sx={{
          p: collapsed ? 1 : 2,
          borderBottom: 1,
          borderColor: 'divider',
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'space-between',
          minHeight: 64,
        }}
      >
        {!collapsed && (
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            PropertyFlow
          </Typography>
        )}
        
        {variant === 'permanent' && onToggleCollapse && (
          <Tooltip title={collapsed ? 'Expand' : 'Collapse'}>
            <IconButton
              onClick={onToggleCollapse}
              size="small"
              sx={{
                backgroundColor: 'action.hover',
                '&:hover': {
                  backgroundColor: 'action.selected',
                },
              }}
            >
              {collapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
            </IconButton>
          </Tooltip>
        )}
      </Box>

      {/* User Profile */}
      {!collapsed && (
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
      )}

      {/* Navigation */}
      <Box sx={{ flex: 1, overflow: 'auto', py: 1 }}>
        <List component="nav" disablePadding>
          {menuConfig.map((item) => (
            <NavGroup key={item.id} item={item} />
          ))}
        </List>
      </Box>

      {/* Footer */}
      <Box
        sx={{
          p: 2,
          borderTop: 1,
          borderColor: 'divider',
          textAlign: 'center',
        }}
      >
        {!collapsed && (
          <Typography variant="caption" color="text.secondary">
            PropertyFlow v1.0.0
          </Typography>
        )}
      </Box>
    </Box>
  );

  return (
    <Drawer
      variant={variant}
      open={open}
      onClose={onClose}
      sx={{
        width: currentWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: currentWidth,
          boxSizing: 'border-box',
          transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
          border: 'none',
          boxShadow: theme.shadows[8],
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
};

export default Sidebar;