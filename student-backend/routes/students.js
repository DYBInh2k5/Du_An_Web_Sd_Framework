const express = require('express');
const {
  getStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
  getTopStudents,
  getStudentsByMajor,
  addNote,
  getStatistics
} = require('../controllers/studentController');

const { protect, authorize } = require('../middleware/auth');
const { studentValidation } = require('../utils/validators');

const router = express.Router();

// All routes are protected
router.use(protect);

// Statistics route (must be before /:id route)
router.get('/stats', authorize('admin', 'teacher'), getStatistics);

// Top students route
router.get('/top/:limit', getTopStudents);

// Students by major route
router.get('/major/:major', getStudentsByMajor);

// Main CRUD routes
router
  .route('/')
  .get(getStudents)
  .post(authorize('admin', 'teacher'), studentValidation.create, createStudent);

router
  .route('/:id')
  .get(getStudent)
  .put(authorize('admin', 'teacher'), studentValidation.update, updateStudent)
  .delete(authorize('admin'), deleteStudent);

// Notes route
router.post('/:id/notes', authorize('admin', 'teacher'), studentValidation.addNote, addNote);

module.exports = router;