import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  checkIn: {
    type: String,
    required: true
  },
  checkOut: {
    type: String
  },
  status: {
    type: String,
    enum: ['present', 'absent', 'late', 'half_day', 'work_from_home', 'on_leave'],
    required: true,
    default: 'present'
  },
  workHours: {
    type: Number,
    default: 0
  },
  notes: String
}, {
  timestamps: true
});

// Index for faster queries
attendanceSchema.index({ employee: 1, date: 1 });

export default mongoose.model('Attendance', attendanceSchema);
