const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');
const Student = require('../models/Student');

// Sample data
const users = [
  {
    name: 'Admin User',
    email: 'admin@school.edu.vn',
    password: 'Admin123',
    role: 'admin',
    avatar: '👨‍💼'
  },
  {
    name: 'Giáo viên Nguyễn',
    email: 'teacher@school.edu.vn',
    password: 'Teacher123',
    role: 'teacher',
    avatar: '👨‍🏫'
  },
  {
    name: 'Sinh viên Test',
    email: 'student@school.edu.vn',
    password: 'Student123',
    role: 'student',
    avatar: '👨‍🎓'
  }
];

const students = [
  {
    name: 'Nguyễn Văn An',
    email: 'an.nguyen@student.edu.vn',
    phone: '0901234567',
    major: 'Công nghệ thông tin',
    year: 3,
    gpa: 3.5,
    gender: 'Nam',
    dateOfBirth: new Date('2001-05-15'),
    address: {
      city: 'Hà Nội',
      province: 'Hà Nội'
    }
  },
  {
    name: 'Trần Thị Bình',
    email: 'binh.tran@student.edu.vn',
    phone: '0912345678',
    major: 'Kinh tế',
    year: 2,
    gpa: 3.8,
    gender: 'Nữ',
    dateOfBirth: new Date('2002-08-20'),
    address: {
      city: 'Hồ Chí Minh',
      province: 'Hồ Chí Minh'
    }
  },
  {
    name: 'Lê Hoàng Cường',
    email: 'cuong.le@student.edu.vn',
    phone: '0923456789',
    major: 'Kỹ thuật phần mềm',
    year: 4,
    gpa: 3.2,
    gender: 'Nam',
    dateOfBirth: new Date('2000-12-10'),
    address: {
      city: 'Đà Nẵng',
      province: 'Đà Nẵng'
    }
  },
  {
    name: 'Phạm Thị Dung',
    email: 'dung.pham@student.edu.vn',
    phone: '0934567890',
    major: 'Quản trị kinh doanh',
    year: 1,
    gpa: 3.6,
    gender: 'Nữ',
    dateOfBirth: new Date('2003-03-25'),
    address: {
      city: 'Cần Thơ',
      province: 'Cần Thơ'
    }
  },
  {
    name: 'Võ Minh Tuấn',
    email: 'tuan.vo@student.edu.vn',
    phone: '0945678901',
    major: 'Kỹ thuật cơ khí',
    year: 3,
    gpa: 2.8,
    gender: 'Nam',
    dateOfBirth: new Date('2001-07-18'),
    address: {
      city: 'Hải Phòng',
      province: 'Hải Phòng'
    }
  }
];

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);

    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Student.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create users
    const createdUsers = await User.create(users);
    console.log(`👥 Created ${createdUsers.length} users`);

    // Create students
    const createdStudents = await Student.create(students);
    console.log(`🎓 Created ${createdStudents.length} students`);

    console.log('✅ Seed data created successfully!');
    console.log('\n📋 Login credentials:');
    console.log('Admin: admin@school.edu.vn / Admin123');
    console.log('Teacher: teacher@school.edu.vn / Teacher123');
    console.log('Student: student@school.edu.vn / Student123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
};

// Run if called directly
if (require.main === module) {
  seedData();
}

module.exports = seedData;