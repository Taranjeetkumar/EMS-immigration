'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  TextField,
  InputAdornment,
  Chip,
  Avatar,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  MenuItem,
  Alert,
} from '@mui/material';
import {
  Search,
  Add,
  Edit,
  Delete,
  Payment,
  Visibility,
} from '@mui/icons-material';
import DashboardLayout from '@/components/DashboardLayout';
import { clientAPI } from '@/lib/api';
import { format } from 'date-fns';

export default function ClientsPage() {
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [editingClient, setEditingClient] = useState<any>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: 'male',
    nationality: '',
    passportNumber: '',
    passportExpiry: '',
    visaType: 'tourist',
    destinationCountry: '',
    totalFee: '',
    caseStatus: 'inquiry',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: '',
    },
  });

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    try {
      setLoading(true);
      const response = await clientAPI.getAll({ search });
      setClients(response.data.data);
    } catch (error: any) {
      console.error('Error loading clients:', error);
      setError('Failed to load clients');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (client: any = null) => {
    if (client) {
      setEditingClient(client);
      setFormData({
        firstName: client.firstName || '',
        lastName: client.lastName || '',
        email: client.email || '',
        phone: client.phone || '',
        dateOfBirth: client.dateOfBirth ? format(new Date(client.dateOfBirth), 'yyyy-MM-dd') : '',
        gender: client.gender || 'male',
        nationality: client.nationality || '',
        passportNumber: client.passportNumber || '',
        passportExpiry: client.passportExpiry ? format(new Date(client.passportExpiry), 'yyyy-MM-dd') : '',
        visaType: client.visaType || 'tourist',
        destinationCountry: client.destinationCountry || '',
        totalFee: client.totalFee?.toString() || '',
        caseStatus: client.caseStatus || 'inquiry',
        address: client.address || {
          street: '',
          city: '',
          state: '',
          zipCode: '',
          country: '',
        },
      });
    } else {
      setEditingClient(null);
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        dateOfBirth: '',
        gender: 'male',
        nationality: '',
        passportNumber: '',
        passportExpiry: '',
        visaType: 'tourist',
        destinationCountry: '',
        totalFee: '',
        caseStatus: 'inquiry',
        address: {
          street: '',
          city: '',
          state: '',
          zipCode: '',
          country: '',
        },
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingClient(null);
    setError('');
  };

  const handleSubmit = async () => {
    try {
      setError('');
      if (editingClient) {
        await clientAPI.update(editingClient._id, formData);
        setSuccess('Client updated successfully');
      } else {
        await clientAPI.create(formData);
        setSuccess('Client created successfully');
      }
      handleCloseDialog();
      loadClients();
      setTimeout(() => setSuccess(''), 3000);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to save client');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this client?')) {
      try {
        await clientAPI.delete(id);
        setSuccess('Client deleted successfully');
        loadClients();
        setTimeout(() => setSuccess(''), 3000);
      } catch (error: any) {
        setError('Failed to delete client');
      }
    }
  };

  const filteredClients = clients.filter(client =>
    `${client.firstName} ${client.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
    client.email.toLowerCase().includes(search.toLowerCase()) ||
    client.clientCode?.toLowerCase().includes(search.toLowerCase()) ||
    client.passportNumber?.toLowerCase().includes(search.toLowerCase())
  );

  const getCaseStatusColor = (status: string) => {
    const colors: any = {
      inquiry: 'bg-gray-100 text-gray-800',
      documentation: 'bg-yellow-100 text-yellow-800',
      processing: 'bg-blue-100 text-blue-800',
      interview: 'bg-purple-100 text-purple-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      completed: 'bg-teal-100 text-teal-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <DashboardLayout>
      <Box>
        {/* Header */}
        <Box className="flex justify-between items-center mb-6">
          <Box>
            <Typography variant="h5" className="font-bold text-gray-800">
              Client Management
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Manage immigration cases and client information
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => handleOpenDialog()}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
          >
            Add Client
          </Button>
        </Box>

        {/* Alerts */}
        {success && <Alert severity="success" className="mb-4">{success}</Alert>}
        {error && <Alert severity="error" className="mb-4">{error}</Alert>}

        {/* Search */}
        <Card className="mb-6">
          <CardContent>
            <TextField
              fullWidth
              placeholder="Search clients by name, email, code or passport..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
          </CardContent>
        </Card>

        {/* Clients Table */}
        <Card>
          <CardContent>
            {loading ? (
              <Box className="flex justify-center py-8">
                <CircularProgress />
              </Box>
            ) : (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Client</TableCell>
                      <TableCell>Code</TableCell>
                      <TableCell>Visa Type</TableCell>
                      <TableCell>Destination</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Payment</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredClients.map((client) => (
                      <TableRow key={client._id} hover>
                        <TableCell>
                          <Box className="flex items-center gap-3">
                            <Avatar className="bg-gradient-to-br from-blue-500 to-purple-500">
                              {client.firstName?.charAt(0)}
                              {client.lastName?.charAt(0)}
                            </Avatar>
                            <Box>
                              <Typography variant="body2" className="font-semibold">
                                {client.firstName} {client.lastName}
                              </Typography>
                              <Typography variant="caption" color="textSecondary">
                                {client.email}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip label={client.clientCode} size="small" variant="outlined" />
                        </TableCell>
                        <TableCell className="capitalize">
                          {client.visaType?.replace('_', ' ')}
                        </TableCell>
                        <TableCell>{client.destinationCountry}</TableCell>
                        <TableCell>
                          <Chip
                            label={client.caseStatus}
                            size="small"
                            className={getCaseStatusColor(client.caseStatus)}
                          />
                        </TableCell>
                        <TableCell>
                          <Box>
                            <Typography variant="body2" className="font-semibold">
                              ${client.totalFee}
                            </Typography>
                            <Typography variant="caption" color="textSecondary">
                              Paid: ${client.paidAmount || 0}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <IconButton
                            size="small"
                            onClick={() => handleOpenDialog(client)}
                            className="text-blue-600"
                          >
                            <Edit fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleDelete(client._id)}
                            className="text-red-600"
                          >
                            <Delete fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </CardContent>
        </Card>

        {/* Add/Edit Dialog */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <DialogTitle>
            {editingClient ? 'Edit Client' : 'Add New Client'}
          </DialogTitle>
          <DialogContent>
            {error && <Alert severity="error" className="mb-4">{error}</Alert>}
            <Grid container spacing={2} className="mt-2">
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="First Name"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Last Name"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Date of Birth"
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  select
                  label="Gender"
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                >
                  <MenuItem value="male">Male</MenuItem>
                  <MenuItem value="female">Female</MenuItem>
                  <MenuItem value="other">Other</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Nationality"
                  value={formData.nationality}
                  onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Passport Number"
                  value={formData.passportNumber}
                  onChange={(e) => setFormData({ ...formData, passportNumber: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Passport Expiry"
                  type="date"
                  value={formData.passportExpiry}
                  onChange={(e) => setFormData({ ...formData, passportExpiry: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  select
                  label="Visa Type"
                  value={formData.visaType}
                  onChange={(e) => setFormData({ ...formData, visaType: e.target.value })}
                >
                  <MenuItem value="tourist">Tourist</MenuItem>
                  <MenuItem value="student">Student</MenuItem>
                  <MenuItem value="work">Work</MenuItem>
                  <MenuItem value="business">Business</MenuItem>
                  <MenuItem value="family">Family</MenuItem>
                  <MenuItem value="pr">Permanent Resident</MenuItem>
                  <MenuItem value="citizen">Citizenship</MenuItem>
                  <MenuItem value="other">Other</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Destination Country"
                  value={formData.destinationCountry}
                  onChange={(e) => setFormData({ ...formData, destinationCountry: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Total Fee"
                  type="number"
                  value={formData.totalFee}
                  onChange={(e) => setFormData({ ...formData, totalFee: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  select
                  label="Case Status"
                  value={formData.caseStatus}
                  onChange={(e) => setFormData({ ...formData, caseStatus: e.target.value })}
                >
                  <MenuItem value="inquiry">Inquiry</MenuItem>
                  <MenuItem value="documentation">Documentation</MenuItem>
                  <MenuItem value="processing">Processing</MenuItem>
                  <MenuItem value="interview">Interview</MenuItem>
                  <MenuItem value="approved">Approved</MenuItem>
                  <MenuItem value="rejected">Rejected</MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                </TextField>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button
              variant="contained"
              onClick={handleSubmit}
              className="bg-gradient-to-r from-blue-600 to-purple-600"
            >
              {editingClient ? 'Update' : 'Create'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </DashboardLayout>
  );
}
