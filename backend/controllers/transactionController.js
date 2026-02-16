import Transaction from '../models/Transaction.js';

// @desc    Get all transactions
// @route   GET /api/transactions
// @access  Private
export const getTransactions = async (req, res) => {
  try {
    const { type, category, startDate, endDate, status } = req.query;
    let query = {};

    if (type) query.type = type;
    if (category) query.category = category;
    if (status) query.status = status;
    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const transactions = await Transaction.find(query)
      .populate('client', 'firstName lastName clientCode')
      .populate('employee', 'firstName lastName employeeCode')
      .populate('createdBy', 'name')
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: transactions.length,
      data: transactions
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Get single transaction
// @route   GET /api/transactions/:id
// @access  Private
export const getTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id)
      .populate('client', 'firstName lastName clientCode')
      .populate('employee', 'firstName lastName employeeCode')
      .populate('createdBy', 'name');

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    res.status(200).json({
      success: true,
      data: transaction
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Create transaction
// @route   POST /api/transactions
// @access  Private
export const createTransaction = async (req, res) => {
  try {
    req.body.createdBy = req.user._id;

    const transaction = await Transaction.create(req.body);

    await transaction.populate('createdBy', 'name');

    res.status(201).json({
      success: true,
      data: transaction
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Update transaction
// @route   PUT /api/transactions/:id
// @access  Private/Admin/Accountant
export const updateTransaction = async (req, res) => {
  try {
    let transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    transaction = await Transaction.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    })
      .populate('client', 'firstName lastName clientCode')
      .populate('employee', 'firstName lastName employeeCode')
      .populate('createdBy', 'name');

    res.status(200).json({
      success: true,
      data: transaction
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Delete transaction
// @route   DELETE /api/transactions/:id
// @access  Private/Admin
export const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    await transaction.deleteOne();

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

// @desc    Get financial summary
// @route   GET /api/transactions/summary
// @access  Private
export const getFinancialSummary = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    let dateQuery = {};

    if (startDate && endDate) {
      dateQuery = {
        date: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      };
    }

    const transactions = await Transaction.find({
      ...dateQuery,
      status: 'completed'
    });

    const summary = {
      totalIncome: 0,
      totalExpense: 0,
      netProfit: 0,
      byCategory: {},
      byPaymentMethod: {}
    };

    transactions.forEach(txn => {
      if (txn.type === 'income') {
        summary.totalIncome += txn.amount;
      } else {
        summary.totalExpense += txn.amount;
      }

      // By category
      if (!summary.byCategory[txn.category]) {
        summary.byCategory[txn.category] = { income: 0, expense: 0 };
      }
      if (txn.type === 'income') {
        summary.byCategory[txn.category].income += txn.amount;
      } else {
        summary.byCategory[txn.category].expense += txn.amount;
      }

      // By payment method
      if (!summary.byPaymentMethod[txn.paymentMethod]) {
        summary.byPaymentMethod[txn.paymentMethod] = { income: 0, expense: 0 };
      }
      if (txn.type === 'income') {
        summary.byPaymentMethod[txn.paymentMethod].income += txn.amount;
      } else {
        summary.byPaymentMethod[txn.paymentMethod].expense += txn.amount;
      }
    });

    summary.netProfit = summary.totalIncome - summary.totalExpense;

    res.status(200).json({
      success: true,
      data: summary
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Get monthly revenue data
// @route   GET /api/transactions/monthly
// @access  Private
export const getMonthlyRevenue = async (req, res) => {
  try {
    const year = parseInt(req.query.year) || new Date().getFullYear();

    const monthlyData = await Transaction.aggregate([
      {
        $match: {
          date: {
            $gte: new Date(year, 0, 1),
            $lte: new Date(year, 11, 31)
          },
          status: 'completed'
        }
      },
      {
        $group: {
          _id: {
            month: { $month: '$date' },
            type: '$type'
          },
          total: { $sum: '$amount' }
        }
      },
      {
        $sort: { '_id.month': 1 }
      }
    ]);

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const result = months.map((month, index) => {
      const incomeData = monthlyData.find(d => d._id.month === index + 1 && d._id.type === 'income');
      const expenseData = monthlyData.find(d => d._id.month === index + 1 && d._id.type === 'expense');

      return {
        month,
        income: incomeData ? incomeData.total : 0,
        expense: expenseData ? expenseData.total : 0
      };
    });

    res.status(200).json({
      success: true,
      data: result
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};
