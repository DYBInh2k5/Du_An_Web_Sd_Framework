const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Tên sinh viên là bắt buộc'],
    trim: true,
    minlength: [2, 'Tên phải có ít nhất 2 ký tự'],
    maxlength: [100, 'Tên không được quá 100 ký tự']
  },
  email: {
    type: String,
    required: [true, 'Email là bắt buộc'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Email không hợp lệ'
    ]
  },
  phone: {
    type: String,
    required: [true, 'Số điện thoại là bắt buộc'],
    match: [
      /^(\+84|84|0)[3|5|7|8|9][0-9]{8}$/,
      'Số điện thoại không hợp lệ'
    ]
  },
  major: {
    type: String,
    required: [true, 'Ngành học là bắt buộc'],
    enum: [
      'Công nghệ thông tin',
      'Kỹ thuật phần mềm',
      'Khoa học máy tính',
      'Kinh tế',
      'Quản trị kinh doanh',
      'Kế toán',
      'Marketing',
      'Luật',
      'Y khoa',
      'Dược',
      'Kỹ thuật cơ khí',
      'Kỹ thuật điện',
      'Kiến trúc',
      'Xây dựng'
    ]
  },
  year: {
    type: Number,
    required: [true, 'Năm học là bắt buộc'],
    min: [1, 'Năm học phải từ 1 đến 6'],
    max: [6, 'Năm học phải từ 1 đến 6']
  },
  gpa: {
    type: Number,
    required: [true, 'GPA là bắt buộc'],
    min: [0, 'GPA phải từ 0.0 đến 4.0'],
    max: [4, 'GPA phải từ 0.0 đến 4.0'],
    set: function(val) {
      return Math.round(val * 10) / 10; // Round to 1 decimal place
    }
  },
  avatar: {
    type: String,
    default: '👤'
  },
  address: {
    street: String,
    city: String,
    province: String,
    zipCode: String
  },
  dateOfBirth: {
    type: Date
  },
  gender: {
    type: String,
    enum: ['Nam', 'Nữ', 'Khác'],
    default: 'Khác'
  },
  enrollmentDate: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  },
  // Reference to User (if student has login account)
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  // Academic records
  courses: [{
    courseId: String,
    courseName: String,
    credits: Number,
    grade: String,
    semester: String,
    year: Number
  }],
  // Notes from teachers/admin
  notes: [{
    content: String,
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// Indexes for better performance
studentSchema.index({ email: 1 });
studentSchema.index({ major: 1 });
studentSchema.index({ year: 1 });
studentSchema.index({ gpa: -1 }); // Descending for top students
studentSchema.index({ name: 'text', email: 'text' }); // Text search

// Virtual for age calculation
studentSchema.virtual('age').get(function() {
  if (!this.dateOfBirth) return null;
  const today = new Date();
  const birthDate = new Date(this.dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
});

// Virtual for GPA classification
studentSchema.virtual('gpaClassification').get(function() {
  if (this.gpa >= 3.5) return 'Xuất sắc';
  if (this.gpa >= 3.0) return 'Giỏi';
  if (this.gpa >= 2.5) return 'Khá';
  if (this.gpa >= 2.0) return 'Trung bình';
  return 'Yếu';
});

// Static method for search
studentSchema.statics.search = function(query) {
  return this.find({
    $or: [
      { name: { $regex: query, $options: 'i' } },
      { email: { $regex: query, $options: 'i' } },
      { major: { $regex: query, $options: 'i' } }
    ],
    isActive: true
  });
};

// Static method for top students
studentSchema.statics.getTopStudents = function(limit = 10) {
  return this.find({ isActive: true })
    .sort({ gpa: -1 })
    .limit(limit);
};

// Static method for students by major
studentSchema.statics.getByMajor = function(major) {
  return this.find({ major, isActive: true })
    .sort({ gpa: -1 });
};

// Pre-save middleware
studentSchema.pre('save', function() {
  // Auto-generate avatar based on gender
  if (!this.avatar || this.avatar === '👤') {
    if (this.gender === 'Nam') {
      this.avatar = '👨‍🎓';
    } else if (this.gender === 'Nữ') {
      this.avatar = '👩‍🎓';
    } else {
      this.avatar = '🧑‍🎓';
    }
  }
});

// Ensure virtual fields are included in JSON
studentSchema.set('toJSON', { virtuals: true });
studentSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Student', studentSchema);