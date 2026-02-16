import Salary from '../models/Salary.js';
import Employee from '../models/Employee.js';
import Transaction from '../models/Transaction.js';

// @desc    Get all salary records
// @route   GET /api/salaries
// @access  Private
export const getSalaryRecords = async (req, res) => {
  try {
    const { employee, month, year, status } = req.query;
    let query = {};

    if (employee) query.employee = employee;
    if (month) query.month = parseInt(month);
    if (year) query.year = parseInt(year);
    if (status) query.status = status;

    const salaries = await Salary.find(query)
      .populate('employee', 'firstName lastName employeeCode department designation')
      .sort({ year: -1, month: -1 });

    res.status(200).json({
      success: true,
      count: salaries.length,
      data: salaries
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Get single salary record
// @route   GET /api/salaries/:id
// @access  Private
export const getSalaryRecord = async (req, res) => {
  try {
    const salary = await Salary.findById(req.params.id)
      .populate('employee', 'firstName lastName employeeCode department designation bankName bankAccountNumber');

    if (!salary) {
      return res.status(404).json({
        success: false,
        message: 'Salary record not found'
      });
    }

    res.status(200).json({
      success: true,
      data: salary
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Create salary record
// @route   POST /api/salaries
// @access  Private/Admin/Accountant
export const createSalaryRecord = async (req, res) => {
  try {
    const { employee, month, year, basicSalary, allowances, deductions, bonus, overtime } = req.body;

    // Check if salary record already exists
    const existingSalary = await Salary.findOne({ employee, month, year });
    if (existingSalary) {
      return res.status(400).json({
        success: false,
        message: 'Salary record already exists for this month'
      });
    }

    const salary = await Salary.create({
      employee,
      month,
      year,
      basicSalary,
      allowances: allowances || 0,
      deductions: deductions || 0,
      bonus: bonus || 0,
      overtime: overtime || 0
    });

    await salary.populate('employee', 'firstName lastName employeeCode');

    res.status(201).json({
      success: true,
      data: salary
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Update salary record
// @route   PUT /api/salaries/:id
// @access  Private/Admin/Accountant
export const updateSalaryRecord = async (req, res) => {
  try {
    let salary = await Salary.findById(req.params.id);

    if (!salary) {
      return res.status(404).json({
        success: false,
        message: 'Salary record not found'
      });
    }

    if (salary.status === 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Cannot update a paid salary record'
      });
    }

    salary = await Salary.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('employee', 'firstName lastName employeeCode');

    res.status(200).json({
      success: true,
      data: salary
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Process salary payment
// @route   PUT /api/salaries/:id/pay
// @access  Private/Admin/Accountant
export const processSalaryPayment = async (req, res) => {
  try {
    let salary = await Salary.findById(req.params.id).populate('employee');

    if (!salary) {
      return res.status(404).json({
        success: false,
        message: 'Salary record not found'
      });
    }

    if (salary.status === 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Salary has already been paid'
      });
    }

    salary.status = 'paid';
    salary.paidOn = new Date();
    salary.paymentMethod = req.body.paymentMethod || 'bank_transfer';
    await salary.save();

    // Create transaction record
    await Transaction.create({
      type: 'expense',
      category: 'salary',
      amount: salary.netSalary,
      description: `Salary payment - ${salary.employee.firstName} ${salary.employee.lastName} - ${salary.month}/${salary.year}`,
      employee: salary.employee._id,
      paymentMethod: salary.paymentMethod,
      createdBy: req.user._id
    });

    await salary.populate('employee', 'firstName lastName employeeCode');

    res.status(200).json({
      success: true,
      data: salary
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Delete salary record
// @route   DELETE /api/salaries/:id
// @access  Private/Admin
export const deleteSalaryRecord = async (req, res) => {
  try {
    const salary = await Salary.findById(req.params.id);

    if (!salary) {
      return res.status(404).json({
        success: false,
        message: 'Salary record not found'
      });
    }

    if (salary.status === 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete a paid salary record'
      });
    }

    await salary.deleteOne();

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

// @desc    Generate salaries for all employees
// @route   POST /api/salaries/generate
// @access  Private/Admin/Accountant
export const generateMonthlySalaries = async (req, res) => {
  try {
    const { month, year } = req.body;

    const employees = await Employee.find({ status: 'active' });
    const created = [];
    const skipped = [];

    for (const employee of employees) {
      const existing = await Salary.findOne({
        employee: employee._id,
        month,
        year
      });

      if (existing) {
        skipped.push(employee.employeeCode);
        continue;
      }

      const salary = await Salary.create({
        employee: employee._id,
        month,
        year,
        basicSalary: employee.salary,
        allowances: 0,
        deductions: 0,
        bonus: 0,
        overtime: 0
      });

      created.push(salary);
    }

    res.status(201).json({
      success: true,
      data: {
        created: created.length,
        skipped: skipped.length,
        skippedCodes: skipped
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};
