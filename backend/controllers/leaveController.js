import LeaveRequest from '../models/LeaveRequest.js';

// @desc    Get all leave requests
// @route   GET /api/leaves
// @access  Private
export const getLeaveRequests = async (req, res) => {
  try {
    const { employee, status, type } = req.query;
    let query = {};

    if (employee) query.employee = employee;
    if (status) query.status = status;
    if (type) query.type = type;

    const leaves = await LeaveRequest.find(query)
      .populate('employee', 'firstName lastName employeeCode department avatar')
      .populate('approvedBy', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: leaves.length,
      data: leaves
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Get single leave request
// @route   GET /api/leaves/:id
// @access  Private
export const getLeaveRequest = async (req, res) => {
  try {
    const leave = await LeaveRequest.findById(req.params.id)
      .populate('employee', 'firstName lastName employeeCode department')
      .populate('approvedBy', 'name');

    if (!leave) {
      return res.status(404).json({
        success: false,
        message: 'Leave request not found'
      });
    }

    res.status(200).json({
      success: true,
      data: leave
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Create leave request
// @route   POST /api/leaves
// @access  Private
export const createLeaveRequest = async (req, res) => {
  try {
    const leave = await LeaveRequest.create(req.body);

    await leave.populate('employee', 'firstName lastName employeeCode');

    res.status(201).json({
      success: true,
      data: leave
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Update leave request
// @route   PUT /api/leaves/:id
// @access  Private
export const updateLeaveRequest = async (req, res) => {
  try {
    let leave = await LeaveRequest.findById(req.params.id);

    if (!leave) {
      return res.status(404).json({
        success: false,
        message: 'Leave request not found'
      });
    }

    // Only allow updates if status is pending
    if (leave.status !== 'pending' && !req.body.status) {
      return res.status(400).json({
        success: false,
        message: 'Cannot update an already processed leave request'
      });
    }

    leave = await LeaveRequest.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('employee', 'firstName lastName employeeCode');

    res.status(200).json({
      success: true,
      data: leave
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Approve leave request
// @route   PUT /api/leaves/:id/approve
// @access  Private/Admin/Manager/HR
export const approveLeaveRequest = async (req, res) => {
  try {
    let leave = await LeaveRequest.findById(req.params.id);

    if (!leave) {
      return res.status(404).json({
        success: false,
        message: 'Leave request not found'
      });
    }

    if (leave.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Leave request has already been processed'
      });
    }

    leave.status = 'approved';
    leave.approvedBy = req.user._id;
    leave.approvedAt = new Date();
    await leave.save();

    await leave.populate('employee', 'firstName lastName employeeCode');
    await leave.populate('approvedBy', 'name');

    res.status(200).json({
      success: true,
      data: leave
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Reject leave request
// @route   PUT /api/leaves/:id/reject
// @access  Private/Admin/Manager/HR
export const rejectLeaveRequest = async (req, res) => {
  try {
    let leave = await LeaveRequest.findById(req.params.id);

    if (!leave) {
      return res.status(404).json({
        success: false,
        message: 'Leave request not found'
      });
    }

    if (leave.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Leave request has already been processed'
      });
    }

    leave.status = 'rejected';
    leave.approvedBy = req.user._id;
    leave.approvedAt = new Date();
    leave.rejectionReason = req.body.reason || '';
    await leave.save();

    await leave.populate('employee', 'firstName lastName employeeCode');

    res.status(200).json({
      success: true,
      data: leave
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Delete leave request
// @route   DELETE /api/leaves/:id
// @access  Private
export const deleteLeaveRequest = async (req, res) => {
  try {
    const leave = await LeaveRequest.findById(req.params.id);

    if (!leave) {
      return res.status(404).json({
        success: false,
        message: 'Leave request not found'
      });
    }

    // Only allow deletion if status is pending
    if (leave.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete a processed leave request'
      });
    }

    await leave.deleteOne();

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

// @desc    Get leave balance for an employee
// @route   GET /api/leaves/balance/:employeeId
// @access  Private
export const getLeaveBalance = async (req, res) => {
  try {
    const currentYear = new Date().getFullYear();
    const startOfYear = new Date(currentYear, 0, 1);
    const endOfYear = new Date(currentYear, 11, 31);

    const approvedLeaves = await LeaveRequest.find({
      employee: req.params.employeeId,
      status: 'approved',
      startDate: { $gte: startOfYear, $lte: endOfYear }
    });

    // Default leave allocation
    const allocation = {
      annual: 20,
      sick: 10,
      casual: 5,
      maternity: 90,
      paternity: 14,
      unpaid: 0
    };

    const used = {
      annual: 0,
      sick: 0,
      casual: 0,
      maternity: 0,
      paternity: 0,
      unpaid: 0
    };

    approvedLeaves.forEach(leave => {
      used[leave.type] += leave.numberOfDays;
    });

    const balance = {};
    Object.keys(allocation).forEach(type => {
      balance[type] = {
        allocated: allocation[type],
        used: used[type],
        remaining: allocation[type] - used[type]
      };
    });

    res.status(200).json({
      success: true,
      data: balance
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};
