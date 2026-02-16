import Client from '../models/Client.js';
import Transaction from '../models/Transaction.js';

// @desc    Get all clients
// @route   GET /api/clients
// @access  Private
export const getClients = async (req, res) => {
  try {
    const { visaType, caseStatus, paymentStatus, search } = req.query;
    let query = {};

    if (visaType) query.visaType = visaType;
    if (caseStatus) query.caseStatus = caseStatus;
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { clientCode: { $regex: search, $options: 'i' } },
        { passportNumber: { $regex: search, $options: 'i' } }
      ];
    }

    let clients = await Client.find(query).populate('assignedEmployee', 'firstName lastName employeeCode');

    // Filter by payment status (virtual field)
    if (paymentStatus) {
      clients = clients.filter(client => client.paymentStatus === paymentStatus);
    }

    res.status(200).json({
      success: true,
      count: clients.length,
      data: clients
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Get single client
// @route   GET /api/clients/:id
// @access  Private
export const getClient = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id).populate('assignedEmployee', 'firstName lastName employeeCode email phone');

    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    res.status(200).json({
      success: true,
      data: client
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Create new client
// @route   POST /api/clients
// @access  Private
export const createClient = async (req, res) => {
  try {
    // Generate client code
    const count = await Client.countDocuments();
    const clientCode = `CLT${String(count + 1).padStart(4, '0')}`;

    const client = await Client.create({
      ...req.body,
      clientCode
    });

    res.status(201).json({
      success: true,
      data: client
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Update client
// @route   PUT /api/clients/:id
// @access  Private
export const updateClient = async (req, res) => {
  try {
    let client = await Client.findById(req.params.id);

    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    client = await Client.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: client
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Delete client
// @route   DELETE /api/clients/:id
// @access  Private/Admin
export const deleteClient = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);

    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    await client.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Add payment to client
// @route   POST /api/clients/:id/payments
// @access  Private
export const addPayment = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);

    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    const { amount, method, reference, notes } = req.body;

    // Add to payment history
    client.paymentHistory.push({
      amount,
      method,
      reference,
      notes,
      date: new Date()
    });

    // Update paid amount
    client.paidAmount += amount;
    await client.save();

    // Create transaction record
    await Transaction.create({
      type: 'income',
      category: 'client_payment',
      amount,
      description: `Payment from ${client.firstName} ${client.lastName} - ${client.visaType}`,
      client: client._id,
      paymentMethod: method,
      reference,
      createdBy: req.user._id
    });

    res.status(200).json({
      success: true,
      data: client
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Add document to client
// @route   POST /api/clients/:id/documents
// @access  Private
export const addDocument = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);

    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    client.documents.push(req.body);
    await client.save();

    res.status(200).json({
      success: true,
      data: client
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Delete document from client
// @route   DELETE /api/clients/:id/documents/:docId
// @access  Private
export const deleteDocument = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);

    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    client.documents = client.documents.filter(
      doc => doc._id.toString() !== req.params.docId
    );
    await client.save();

    res.status(200).json({
      success: true,
      data: client
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Update case status
// @route   PUT /api/clients/:id/status
// @access  Private
export const updateCaseStatus = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);

    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    client.caseStatus = req.body.caseStatus;
    if (req.body.notes) {
      client.notes = req.body.notes;
    }
    await client.save();

    res.status(200).json({
      success: true,
      data: client
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};
