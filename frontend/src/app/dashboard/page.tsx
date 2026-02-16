'use client';

import { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Paper,
  Avatar,
  Chip,
  CircularProgress,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  People,
  Business,
  AttachMoney,
  CheckCircle,
  PendingActions,
  Cancel,
} from '@mui/icons-material';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import DashboardLayout from '@/components/DashboardLayout';
import { employeeAPI, clientAPI, transactionAPI, attendanceAPI } from '@/lib/api';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: number;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
}

function StatCard({ title, value, change, icon, color, bgColor }: StatCardProps) {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent>
        <Box className="flex items-start justify-between">
          <Box>
            <Typography variant="body2" color="textSecondary" className="mb-2">
              {title}
            </Typography>
            <Typography variant="h4" className="font-bold mb-1">
              {value}
            </Typography>
            {change !== undefined && (
              <Box className="flex items-center gap-1">
                {change >= 0 ? (
                  <TrendingUp className="text-green-500 text-sm" />
                ) : (
                  <TrendingDown className="text-red-500 text-sm" />
                )}
                <Typography
                  variant="caption"
                  className={change >= 0 ? 'text-green-500' : 'text-red-500'}
                >
                  {Math.abs(change)}% from last month
                </Typography>
              </Box>
            )}
          </Box>
          <Box
            className={`w-14 h-14 rounded-xl flex items-center justify-center ${bgColor}`}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalClients: 0,
    activeClients: 0,
    monthlyRevenue: 0,
    pendingPayments: 0,
    todayAttendance: 0,
  });

  const [recentClients, setRecentClients] = useState<any[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [employees, clients, attendance] = await Promise.all([
        employeeAPI.getAll(),
        clientAPI.getAll(),
        attendanceAPI.getToday(),
      ]);

      const activeClients = clients.data.data.filter(
        (c: any) => c.caseStatus !== 'completed' && c.caseStatus !== 'rejected'
      );

      setStats({
        totalEmployees: employees.data.count,
        totalClients: clients.data.count,
        activeClients: activeClients.length,
        monthlyRevenue: 125000,
        pendingPayments: 45000,
        todayAttendance: attendance.data.count,
      });

      setRecentClients(clients.data.data.slice(0, 5));
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const revenueData = [
    { month: 'Jan', revenue: 65000, expenses: 45000 },
    { month: 'Feb', revenue: 75000, expenses: 48000 },
    { month: 'Mar', revenue: 85000, expenses: 52000 },
    { month: 'Apr', revenue: 95000, expenses: 55000 },
    { month: 'May', revenue: 105000, expenses: 58000 },
    { month: 'Jun', revenue: 125000, expenses: 62000 },
  ];

  const caseStatusData = [
    { name: 'Documentation', value: 12, color: '#3b82f6' },
    { name: 'Processing', value: 25, color: '#f59e0b' },
    { name: 'Interview', value: 8, color: '#8b5cf6' },
    { name: 'Approved', value: 35, color: '#10b981' },
    { name: 'Rejected', value: 5, color: '#ef4444' },
  ];

  if (loading) {
    return (
      <DashboardLayout>
        <Box className="flex items-center justify-center h-96">
          <CircularProgress size={48} />
        </Box>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <Box>
        {/* Welcome Section */}
        <Box className="mb-8">
          <Typography variant="h4" className="font-bold text-gray-800 mb-2">
            Welcome back! 👋
          </Typography>
          <Typography variant="body1" color="textSecondary">
            Here's what's happening with your immigration business today
          </Typography>
        </Box>

        {/* Stats Grid */}
        <Grid container spacing={3} className="mb-8">
          <Grid item xs={12} sm={6} lg={3}>
            <StatCard
              title="Total Employees"
              value={stats.totalEmployees}
              change={12}
              icon={<People className="text-white text-2xl" />}
              color="text-blue-600"
              bgColor="bg-gradient-to-br from-blue-500 to-blue-600"
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <StatCard
              title="Active Clients"
              value={stats.activeClients}
              change={8}
              icon={<Business className="text-white text-2xl" />}
              color="text-purple-600"
              bgColor="bg-gradient-to-br from-purple-500 to-purple-600"
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <StatCard
              title="Monthly Revenue"
              value={`$${(stats.monthlyRevenue / 1000).toFixed(0)}k`}
              change={15}
              icon={<AttachMoney className="text-white text-2xl" />}
              color="text-green-600"
              bgColor="bg-gradient-to-br from-green-500 to-green-600"
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <StatCard
              title="Today's Attendance"
              value={`${stats.todayAttendance}/${stats.totalEmployees}`}
              icon={<CheckCircle className="text-white text-2xl" />}
              color="text-orange-600"
              bgColor="bg-gradient-to-br from-orange-500 to-orange-600"
            />
          </Grid>
        </Grid>

        {/* Charts Section */}
        <Grid container spacing={3} className="mb-8">
          {/* Revenue Chart */}
          <Grid item xs={12} lg={8}>
            <Card>
              <CardContent>
                <Typography variant="h6" className="font-semibold mb-4">
                  Revenue & Expenses Overview
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="revenue"
                      stroke="#10b981"
                      strokeWidth={2}
                      name="Revenue"
                    />
                    <Line
                      type="monotone"
                      dataKey="expenses"
                      stroke="#ef4444"
                      strokeWidth={2}
                      name="Expenses"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Case Status Pie Chart */}
          <Grid item xs={12} lg={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" className="font-semibold mb-4">
                  Case Status Distribution
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={caseStatusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) =>
                        `${name}: ${(percent * 100).toFixed(0)}%`
                      }
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {caseStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Recent Clients */}
        <Card>
          <CardContent>
            <Typography variant="h6" className="font-semibold mb-4">
              Recent Clients
            </Typography>
            <Box className="space-y-3">
              {recentClients.map((client: any) => (
                <Paper key={client._id} className="p-4 hover:shadow-md transition-shadow">
                  <Box className="flex items-center justify-between">
                    <Box className="flex items-center gap-3">
                      <Avatar className="bg-gradient-to-br from-blue-500 to-purple-500">
                        {client.firstName?.charAt(0)}
                        {client.lastName?.charAt(0)}
                      </Avatar>
                      <Box>
                        <Typography variant="body1" className="font-semibold">
                          {client.firstName} {client.lastName}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {client.visaType} • {client.destinationCountry}
                        </Typography>
                      </Box>
                    </Box>
                    <Box className="flex items-center gap-2">
                      <Chip
                        label={client.caseStatus}
                        size="small"
                        className={
                          client.caseStatus === 'approved'
                            ? 'bg-green-100 text-green-800'
                            : client.caseStatus === 'processing'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }
                      />
                      <Typography variant="body2" className="font-semibold text-gray-700">
                        ${client.totalFee}
                      </Typography>
                    </Box>
                  </Box>
                </Paper>
              ))}
            </Box>
          </CardContent>
        </Card>
      </Box>
    </DashboardLayout>
  );
}
