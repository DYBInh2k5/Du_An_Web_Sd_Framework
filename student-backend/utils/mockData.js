// Mock data for testing without MongoDB
const mockUsers = [
  {
    id: '1',
    name: 'Admin User',
    email: 'admin@school.edu.vn',
    role: 'admin',
    avatar: '👨‍💼',
    isActive: true,
    createdAt: new Date()
  },
  {
    id: '2',
    name: 'Giáo viên Nguyễn',
    email: 'teacher@school.edu.vn',
    role: 'teacher',
    avatar: '👨‍🏫',
    isActive: true,
    createdAt: new Date()
  },
  {
    id: '3',
    name: 'Sinh viên Test',
    email: 'student@school.edu.vn',
    role: 'student',
    avatar: '👨‍🎓',
    isActive: true,
    createdAt: new Date()
  }
];

const mockStudents = [
  {
    id: '1',
    name: 'Nguyễn Văn An',
    email: 'an.nguyen@student.edu.vn',
    phone: '0901234567',
    major: 'Công nghệ thông tin',
    year: 3,
    gpa: 3.5,
    gender: 'Nam',
    avatar: '👨‍🎓',
    dateOfBirth: new Date('2001-05-15'),
    address: {
      city: 'Hà Nội',
      province: 'Hà Nội'
    },
    isActive: true,
    createdAt: new Date()
  },
  {
    id: '2',
    name: 'Trần Thị Bình',
    email: 'binh.tran@student.edu.vn',
    phone: '0912345678',
    major: 'Kinh tế',
    year: 2,
    gpa: 3.8,
    gender: 'Nữ',
    avatar: '👩‍🎓',
    dateOfBirth: new Date('2002-08-20'),
    address: {
      city: 'Hồ Chí Minh',
      province: 'Hồ Chí Minh'
    },
    isActive: true,
    createdAt: new Date()
  },
  {
    id: '3',
    name: 'Lê Hoàng Cường',
    email: 'cuong.le@student.edu.vn',
    phone: '0923456789',
    major: 'Kỹ thuật phần mềm',
    year: 4,
    gpa: 3.2,
    gender: 'Nam',
    avatar: '👨‍💻',
    dateOfBirth: new Date('2000-12-10'),
    address: {
      city: 'Đà Nẵng',
      province: 'Đà Nẵng'
    },
    isActive: true,
    createdAt: new Date()
  },
  {
    id: '4',
    name: 'Phạm Thị Dung',
    email: 'dung.pham@student.edu.vn',
    phone: '0934567890',
    major: 'Quản trị kinh doanh',
    year: 1,
    gpa: 3.6,
    gender: 'Nữ',
    avatar: '👩‍🎓',
    dateOfBirth: new Date('2003-03-25'),
    address: {
      city: 'Cần Thơ',
      province: 'Cần Thơ'
    },
    isActive: true,
    createdAt: new Date()
  },
  {
    id: '5',
    name: 'Võ Minh Tuấn',
    email: 'tuan.vo@student.edu.vn',
    phone: '0945678901',
    major: 'Kỹ thuật cơ khí',
    year: 3,
    gpa: 2.8,
    gender: 'Nam',
    avatar: '👨‍🎓',
    dateOfBirth: new Date('2001-07-18'),
    address: {
      city: 'Hải Phòng',
      province: 'Hải Phòng'
    },
    isActive: true,
    createdAt: new Date()
  }
];

module.exports = {
  mockUsers,
  mockStudents
};