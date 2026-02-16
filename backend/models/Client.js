import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: ['passport', 'visa', 'id_proof', 'photo', 'financial_doc', 'education_cert', 'other']
  },
  fileUrl: {
    type: String,
    required: true
  },
  uploadDate: {
    type: Date,
    default: Date.now
  },
  notes: String
});

const paymentHistorySchema = new mongoose.Schema({
  amount: {
    type: Number,
    required: true
  },
  method: {
    type: String,
    enum: ['cash', 'bank_transfer', 'cheque', 'online', 'card'],
    required: true
  },
  reference: String,
  date: {
    type: Date,
    default: Date.now
  },
  notes: String
});

const clientSchema = new mongoose.Schema({
  clientCode: {
    type: String,
    required: true,
    unique: true
  },
  firstName: {
    type: String,
    required: [true, 'Please provide first name'],
    trim: true
  },
  lastName: {
    type: String,
    required: [true, 'Please provide last name'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Please provide email'],
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
  },
  phone: {
    type: String,
    required: [true, 'Please provide phone number']
  },
  dateOfBirth: {
    type: Date,
    required: true
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other'],
    required: true
  },
  nationality: {
    type: String,
    required: true
  },
  passportNumber: {
    type: String,
    required: true
  },
  passportExpiry: {
    type: Date,
    required: true
  },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  visaType: {
    type: String,
    required: true,
    enum: ['tourist', 'student', 'work', 'business', 'family', 'pr', 'citizen', 'other']
  },
  destinationCountry: {
    type: String,
    required: true
  },
  caseStatus: {
    type: String,
    enum: ['inquiry', 'documentation', 'processing', 'interview', 'approved', 'rejected', 'completed'],
    default: 'inquiry'
  },
  applicationDate: {
    type: Date,
    default: Date.now
  },
  interviewDate: Date,
  decisionDate: Date,
  travelDate: Date,
  totalFee: {
    type: Number,
    required: true,
    default: 0
  },
  paidAmount: {
    type: Number,
    default: 0
  },
  paymentHistory: [paymentHistorySchema],
  documents: [documentSchema],
  assignedEmployee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee'
  },
  notes: String
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for full name
clientSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual for pending amount
clientSchema.virtual('pendingAmount').get(function() {
  return this.totalFee - this.paidAmount;
});

// Virtual for payment status
clientSchema.virtual('paymentStatus').get(function() {
  if (this.paidAmount === 0) return 'unpaid';
  if (this.paidAmount < this.totalFee) return 'partial';
  return 'paid';
});

export default mongoose.model('Client', clientSchema);
