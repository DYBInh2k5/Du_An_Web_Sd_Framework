const { validationResult } = require('express-validator');
const Student = require('../models/Student');

// @desc    Get all students
// @route   GET /api/students
// @access  Private
const getStudents = async (req, res, next) => {
  try {
    // Build query
    let query = Student.find({ isActive: true });

    // Search functionality
    if (req.query.search) {
      query = Student.search(req.query.search);
    }

    // Filter by major
    if (req.query.major) {
      query = query.find({ major: req.query.major });
    }

    // Filter by year
    if (req.query.year) {
      query = query.find({ year: parseInt(req.query.year) });
    }

    // Filter by GPA range
    if (req.query.minGpa) {
      query = query.find({ gpa: { $gte: parseFloat(req.query.minGpa) } });
    }
    if (req.query.maxGpa) {
      query = query.find({ gpa: { $lte: parseFloat(req.query.maxGpa) } });
    }

    // Sort
    let sortBy = '-createdAt'; // Default sort by newest
    if (req.query.sort) {
      sortBy = req.query.sort.split(',').join(' ');
    }
    query = query.sort(sortBy);

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Student.countDocuments({ isActive: true });

    query = query.skip(startIndex).limit(limit);

    // Execute query
    const students = await query.populate('userId', 'name email');

    // Pagination result
    const pagination = {};

    if (endIndex < total) {
      pagination.next = {
        page: page + 1,
        limit
      };
    }

    if (startIndex > 0) {
      pagination.prev = {
        page: page - 1,
        limit
      };
    }

    res.status(200).json({
      success: true,
      count: students.length,
      total,
      pagination,
      data: students
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single student
// @route   GET /api/students/:id
// @access  Private
const getStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('userId', 'name email')
      .populate('notes.author', 'name');

    if (!student || !student.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sinh viên'
      });
    }

    res.status(200).json({
      success: true,
      data: student
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new student
// @route   POST /api/students
// @access  Private (Admin/Teacher)
const createStudent = async (req, res, next) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Dữ liệu không hợp lệ',
        errors: errors.array()
      });
    }

    // Check if email already exists
    const existingStudent = await Student.findOne({ email: req.body.email });
    if (existingStudent) {
      return res.status(400).json({
        success: false,
        message: 'Email đã được sử dụng'
      });
    }

    const student = await Student.create(req.body);

    res.status(201).json({
      success: true,
      data: student
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update student
// @route   PUT /api/students/:id
// @access  Private (Admin/Teacher)
const updateStudent = async (req, res, next) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Dữ liệu không hợp lệ',
        errors: errors.array()
      });
    }

    let student = await Student.findById(req.params.id);

    if (!student || !student.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sinh viên'
      });
    }

    // Check if email is being changed and already exists
    if (req.body.email && req.body.email !== student.email) {
      const existingStudent = await Student.findOne({ email: req.body.email });
      if (existingStudent) {
        return res.status(400).json({
          success: false,
          message: 'Email đã được sử dụng'
        });
      }
    }

    student = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: student
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete student (soft delete)
// @route   DELETE /api/students/:id
// @access  Private (Admin)
const deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sinh viên'
      });
    }

    // Soft delete
    student.isActive = false;
    await student.save();

    res.status(200).json({
      success: true,
      message: 'Đã xóa sinh viên thành công'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get top students
// @route   GET /api/students/top/:limit
// @access  Private
const getTopStudents = async (req, res, next) => {
  try {
    const limit = parseInt(req.params.limit) || 10;
    const students = await Student.getTopStudents(limit);

    res.status(200).json({
      success: true,
      count: students.length,
      data: students
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get students by major
// @route   GET /api/students/major/:major
// @access  Private
const getStudentsByMajor = async (req, res, next) => {
  try {
    const students = await Student.getByMajor(req.params.major);

    res.status(200).json({
      success: true,
      count: students.length,
      data: students
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add note to student
// @route   POST /api/students/:id/notes
// @access  Private (Admin/Teacher)
const addNote = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student || !student.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy sinh viên'
      });
    }

    const note = {
      content: req.body.content,
      author: req.user.id
    };

    student.notes.push(note);
    await student.save();

    // Populate the new note
    await student.populate('notes.author', 'name');

    res.status(201).json({
      success: true,
      data: student.notes[student.notes.length - 1]
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get statistics
// @route   GET /api/students/stats
// @access  Private (Admin/Teacher)
const getStatistics = async (req, res, next) => {
  try {
    const totalStudents = await Student.countDocuments({ isActive: true });
    
    // Students by major
    const studentsByMajor = await Student.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$major', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Students by year
    const studentsByYear = await Student.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$year', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    // GPA statistics
    const gpaStats = await Student.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: null,
          avgGpa: { $avg: '$gpa' },
          minGpa: { $min: '$gpa' },
          maxGpa: { $max: '$gpa' }
        }
      }
    ]);

    // GPA distribution
    const gpaDistribution = await Student.aggregate([
      { $match: { isActive: true } },
      {
        $bucket: {
          groupBy: '$gpa',
          boundaries: [0, 2.0, 2.5, 3.0, 3.5, 4.0],
          default: 'Other',
          output: {
            count: { $sum: 1 },
            students: { $push: { name: '$name', gpa: '$gpa' } }
          }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalStudents,
        studentsByMajor,
        studentsByYear,
        gpaStats: gpaStats[0] || { avgGpa: 0, minGpa: 0, maxGpa: 0 },
        gpaDistribution
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
  getTopStudents,
  getStudentsByMajor,
  addNote,
  getStatistics
};