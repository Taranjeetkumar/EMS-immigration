'use client';

import { useState, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Menu,
  MenuItem,
  Badge,
  Tooltip,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  Dashboard,
  People,
  PersonAdd,
  Business,
  AttachMoney,
  CalendarMonth,
  BeachAccess,
  AccountBalance,
  Description,
  Settings,
  Notifications,
  Menu as MenuIcon,
  Logout,
  Flight,
  TrendingUp,
} from '@mui/icons-material';
import { useAuthStore } from '@/store/authStore';

const drawerWidth = 280;

interface Props {
  children: ReactNode;
}

export default function DashboardLayout({ children }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { user, logout } = useAuthStore();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const menuItems = [
    { text: 'Dashboard', icon: <Dashboard />, path: '/dashboard', roles: ['admin', 'manager', 'hr', 'accountant', 'employee'] },
    { text: 'Employees', icon: <People />, path: '/dashboard/employees', roles: ['admin', 'hr', 'manager'] },
    { text: 'Clients', icon: <Business />, path: '/dashboard/clients', roles: ['admin', 'manager', 'hr', 'employee'] },
    { text: 'Attendance', icon: <CalendarMonth />, path: '/dashboard/attendance', roles: ['admin', 'hr', 'manager'] },
    { text: 'Leave Requests', icon: <BeachAccess />, path: '/dashboard/leaves', roles: ['admin', 'hr', 'manager', 'employee'] },
    { text: 'Salary', icon: <AttachMoney />, path: '/dashboard/salary', roles: ['admin', 'hr', 'accountant'] },
    { text: 'Transactions', icon: <AccountBalance />, path: '/dashboard/transactions', roles: ['admin', 'accountant', 'manager'] },
    { text: 'Reports', icon: <TrendingUp />, path: '/dashboard/reports', roles: ['admin', 'manager', 'accountant'] },
  ];

  const filteredMenuItems = menuItems.filter(item =>
    item.roles.includes(user?.role || '')
  );

  const drawer = (
    <Box className="h-full flex flex-col bg-gradient-to-b from-slate-900 to-slate-800">
      {/* Logo */}
      <Box className="p-6">
        <Box className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center shadow-lg">
            <Flight className="text-white text-2xl" />
          </div>
          <Box>
            <Typography variant="h6" className="font-bold text-white">
              Immigration
            </Typography>
            <Typography variant="caption" className="text-gray-400">
              EMS Platform
            </Typography>
          </Box>
        </Box>
      </Box>

      <Divider className="bg-slate-700" />

      {/* Navigation Menu */}
      <List className="flex-1 px-3 py-4">
        {filteredMenuItems.map((item) => {
          const isActive = pathname === item.path;
          return (
            <ListItem key={item.text} disablePadding className="mb-1">
              <ListItemButton
                onClick={() => {
                  router.push(item.path);
                  if (isMobile) setMobileOpen(false);
                }}
                className={`rounded-xl transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg'
                    : 'text-gray-300 hover:bg-slate-700/50'
                }`}
              >
                <ListItemIcon
                  className={isActive ? 'text-white' : 'text-gray-400'}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                  primaryTypographyProps={{
                    className: isActive ? 'font-semibold' : 'font-medium'
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      {/* User Profile Card */}
      <Box className="p-4 border-t border-slate-700">
        <Box className="flex items-center gap-3 p-3 rounded-xl bg-slate-700/50 hover:bg-slate-700 transition-colors cursor-pointer"
          onClick={handleProfileMenuOpen}
        >
          <Avatar className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500">
            {user?.name?.charAt(0) || 'U'}
          </Avatar>
          <Box className="flex-1">
            <Typography variant="body2" className="font-semibold text-white">
              {user?.name || 'User'}
            </Typography>
            <Typography variant="caption" className="text-gray-400 capitalize">
              {user?.role || 'Employee'}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box className="flex h-screen bg-gray-50">
      {/* AppBar */}
      <AppBar
        position="fixed"
        elevation={0}
        className="bg-white border-b border-gray-200"
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
        }}
      >
        <Toolbar className="flex justify-between">
          <IconButton
            color="inherit"
            edge="start"
            onClick={handleDrawerToggle}
            className="mr-2 md:hidden text-gray-700"
          >
            <MenuIcon />
          </IconButton>

          <Typography variant="h6" className="text-gray-800 font-semibold flex-1">
            {filteredMenuItems.find(item => item.path === pathname)?.text || 'Dashboard'}
          </Typography>

          <Box className="flex items-center gap-2">
            <Tooltip title="Notifications">
              <IconButton className="text-gray-700">
                <Badge badgeContent={4} color="error">
                  <Notifications />
                </Badge>
              </IconButton>
            </Tooltip>

            <Tooltip title="Settings">
              <IconButton className="text-gray-700">
                <Settings />
              </IconButton>
            </Tooltip>

            <Avatar
              className="ml-2 cursor-pointer bg-gradient-to-br from-blue-500 to-purple-500"
              onClick={handleProfileMenuOpen}
            >
              {user?.name?.charAt(0) || 'U'}
            </Avatar>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Sidebar */}
      <Box
        component="nav"
        sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
      >
        {/* Mobile drawer */}
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>

        {/* Desktop drawer */}
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      {/* Main Content */}
      <Box
        component="main"
        className="flex-1 overflow-auto"
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          mt: '64px',
          p: 3,
        }}
      >
        {children}
      </Box>

      {/* Profile Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleProfileMenuClose}
        onClick={handleProfileMenuClose}
      >
        <MenuItem onClick={() => router.push('/dashboard/profile')}>
          <ListItemIcon>
            <Settings fontSize="small" />
          </ListItemIcon>
          Profile Settings
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleLogout}>
          <ListItemIcon>
            <Logout fontSize="small" />
          </ListItemIcon>
          Logout
        </MenuItem>
      </Menu>
    </Box>
  );
}
