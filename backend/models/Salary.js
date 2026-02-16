import mongoose from 'mongoose';

const deductionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  type: {
    type: String,
    enum: ['tax', 'insurance', 'provident_fund', 'loan', 'other'],
    required: true
  }
});

const allowanceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  type: {
    type: String,
    enum: ['bonus', 'overtime', 'commission', 'allowance', 'other'],
    required: true
  }
});

const salarySchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },
  month: {
    type: Number,
    required: true,
    min: 1,
    max: 12
  },
  year: {
    type: Number,
    required: true
  },
  basicSalary: {
    type: Number,
    required: true
  },
  allowances: [allowanceSchema],
  deductions: [deductionSchema],
  workingDays: {
    type: Number,
    default: 0
  },
  presentDays: {
    type: Number,
    default: 0
  },
  absentDays: {
    type: Number,
    default: 0
  },
  overtimeHours: {
    type: Number,
    default: 0
  },
  grossSalary: {
    type: Number,
    required: true
  },
  netSalary: {
    type: Number,
    required: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'cancelled'],
    default: 'pending'
  },
  paymentDate: Date,
  paymentMethod: {
    type: String,
    enum: ['bank_transfer', 'cash', 'cheque'],
    default: 'bank_transfer'
  },
  transactionReference: String,
  notes: String,
  generatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Index for faster queries
salarySchema.index({ employee: 1, month: 1, year: 1 });

// Calculate gross salary
salarySchema.pre('save', function(next) {
  this.grossSalary = this.basicSalary + this.allowances.reduce((sum, allowance) => sum + allowance.amount, 0);

  const totalDeductions = this.deductions.reduce((sum, deduction) => sum + deduction.amount, 0);
  this.netSalary = this.grossSalary - totalDeductions;

  next();
});

export default mongoose.model('Salary', salarySchema);
