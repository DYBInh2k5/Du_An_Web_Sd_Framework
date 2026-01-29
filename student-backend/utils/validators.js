const { body } = require('express-validator');

// User validation rules
const userValidation = {
  register: [
    body('name')
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage('Tên phải có từ 2-50 ký tự')
      .matches(/^[a-zA-ZÀ-ỹ\s]+$/)
      .withMessage('Tên chỉ được chứa chữ cái và khoảng trắng'),
    
    body('email')
      .isEmail()
      .withMessage('Email không hợp lệ')
      .normalizeEmail(),
    
    body('password')
      .isLength({ min: 6 })
      .withMessage('Mật khẩu phải có ít nhất 6 ký tự')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage('Mật khẩu phải chứa ít nhất 1 chữ thường, 1 chữ hoa và 1 số'),
    
    body('role')
      .optional()
      .isIn(['admin', 'teacher', 'student'])
      .withMessage('Role không hợp lệ')
  ],

  login: [
    body('email')
      .isEmail()
      .withMessage('Email không hợp lệ')
      .normalizeEmail(),
    
    body('password')
      .notEmpty()
      .withMessage('Mật khẩu là bắt buộc')
  ],

  updatePassword: [
    body('currentPassword')
      .notEmpty()
      .withMessage('Mật khẩu hiện tại là bắt buộc'),
    
    body('newPassword')
      .isLength({ min: 6 })
      .withMessage('Mật khẩu mới phải có ít nhất 6 ký tự')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage('Mật khẩu mới phải chứa ít nhất 1 chữ thường, 1 chữ hoa và 1 số')
  ]
};

// Student validation rules
const studentValidation = {
  create: [
    body('name')
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Tên sinh viên phải có từ 2-100 ký tự')
      .matches(/^[a-zA-ZÀ-ỹ\s]+$/)
      .withMessage('Tên chỉ được chứa chữ cái và khoảng trắng'),
    
    body('email')
      .isEmail()
      .withMessage('Email không hợp lệ')
      .normalizeEmail(),
    
    body('phone')
      .matches(/^(\+84|84|0)[3|5|7|8|9][0-9]{8}$/)
      .withMessage('Số điện thoại không hợp lệ (VD: 0901234567)'),
    
    body('major')
      .isIn([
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
      ])
      .withMessage('Ngành học không hợp lệ'),
    
    body('year')
      .isInt({ min: 1, max: 6 })
      .withMessage('Năm học phải từ 1 đến 6'),
    
    body('gpa')
      .isFloat({ min: 0, max: 4 })
      .withMessage('GPA phải từ 0.0 đến 4.0'),
    
    body('gender')
      .optional()
      .isIn(['Nam', 'Nữ', 'Khác'])
      .withMessage('Giới tính không hợp lệ'),
    
    body('dateOfBirth')
      .optional()
      .isISO8601()
      .withMessage('Ngày sinh không hợp lệ')
      .custom((value) => {
        const birthDate = new Date(value);
        const today = new Date();
        const age = today.getFullYear() - birthDate.getFullYear();
        
        if (age < 16 || age > 100) {
          throw new Error('Tuổi phải từ 16 đến 100');
        }
        return true;
      }),
    
    body('address.city')
      .optional()
      .trim()
      .isLength({ max: 50 })
      .withMessage('Tên thành phố không được quá 50 ký tự'),
    
    body('address.province')
      .optional()
      .trim()
      .isLength({ max: 50 })
      .withMessage('Tên tỉnh không được quá 50 ký tự')
  ],

  update: [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Tên sinh viên phải có từ 2-100 ký tự')
      .matches(/^[a-zA-ZÀ-ỹ\s]+$/)
      .withMessage('Tên chỉ được chứa chữ cái và khoảng trắng'),
    
    body('email')
      .optional()
      .isEmail()
      .withMessage('Email không hợp lệ')
      .normalizeEmail(),
    
    body('phone')
      .optional()
      .matches(/^(\+84|84|0)[3|5|7|8|9][0-9]{8}$/)
      .withMessage('Số điện thoại không hợp lệ (VD: 0901234567)'),
    
    body('major')
      .optional()
      .isIn([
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
      ])
      .withMessage('Ngành học không hợp lệ'),
    
    body('year')
      .optional()
      .isInt({ min: 1, max: 6 })
      .withMessage('Năm học phải từ 1 đến 6'),
    
    body('gpa')
      .optional()
      .isFloat({ min: 0, max: 4 })
      .withMessage('GPA phải từ 0.0 đến 4.0'),
    
    body('gender')
      .optional()
      .isIn(['Nam', 'Nữ', 'Khác'])
      .withMessage('Giới tính không hợp lệ'),
    
    body('dateOfBirth')
      .optional()
      .isISO8601()
      .withMessage('Ngày sinh không hợp lệ')
      .custom((value) => {
        const birthDate = new Date(value);
        const today = new Date();
        const age = today.getFullYear() - birthDate.getFullYear();
        
        if (age < 16 || age > 100) {
          throw new Error('Tuổi phải từ 16 đến 100');
        }
        return true;
      })
  ],

  addNote: [
    body('content')
      .trim()
      .isLength({ min: 1, max: 500 })
      .withMessage('Nội dung ghi chú phải có từ 1-500 ký tự')
  ]
};

module.exports = {
  userValidation,
  studentValidation
};