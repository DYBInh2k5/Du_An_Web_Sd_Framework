import { Student } from './student.entity';
import { PersonalInfo, AcademicInfo, ContactInfo } from '../value-objects';
import { Gender, Major } from '../enums';
import { InvalidGPAError } from '../exceptions';

describe('Student Entity', () => {
  let personalInfo: PersonalInfo;
  let academicInfo: AcademicInfo;
  let contactInfo: ContactInfo;

  beforeEach(() => {
    personalInfo = new PersonalInfo(
      'John Doe',
      new Date('1995-05-15'),
      Gender.MALE,
      'avatar.jpg',
    );

    academicInfo = new AcademicInfo(
      Major.COMPUTER_SCIENCE,
      2,
      3.5,
      new Date('2020-09-01'),
    );

    contactInfo = new ContactInfo(
      'john.doe@example.com',
      '0987654321',
      {
        street: '123 Main St',
        city: 'Ho Chi Minh City',
        state: 'Ho Chi Minh',
        zipCode: '70000',
        country: 'Vietnam',
      },
    );
  });

  describe('create', () => {
    it('should create a new student with valid data', () => {
      const student = Student.create(
        'STU001',
        personalInfo,
        academicInfo,
        contactInfo,
      );

      expect(student.id.value).toBe('STU001');
      expect(student.personalInfo).toBe(personalInfo);
      expect(student.academicInfo).toBe(academicInfo);
      expect(student.contactInfo).toBe(contactInfo);
      expect(student.isActive()).toBe(true);
      expect(student.notes).toEqual([]);
    });
  });

  describe('updateGPA', () => {
    it('should update GPA successfully', () => {
      const student = Student.create(
        'STU001',
        personalInfo,
        academicInfo,
        contactInfo,
      );

      const updatedStudent = student.updateGPA(3.8);

      expect(updatedStudent.academicInfo.gpa).toBe(3.8);
      expect(updatedStudent.metadata.version).toBe(2);
    });

    it('should throw error for invalid GPA', () => {
      const student = Student.create(
        'STU001',
        personalInfo,
        academicInfo,
        contactInfo,
      );

      expect(() => student.updateGPA(5.0)).toThrow(InvalidGPAError);
      expect(() => student.updateGPA(-1.0)).toThrow(InvalidGPAError);
    });
  });

  describe('business logic methods', () => {
    it('should determine if student is eligible for graduation', () => {
      const seniorStudent = Student.create(
        'STU001',
        personalInfo,
        new AcademicInfo(Major.COMPUTER_SCIENCE, 4, 3.0, new Date()),
        contactInfo,
      );

      expect(seniorStudent.isEligibleForGraduation()).toBe(true);

      const freshmanStudent = Student.create(
        'STU002',
        personalInfo,
        new AcademicInfo(Major.COMPUTER_SCIENCE, 1, 3.5, new Date()),
        contactInfo,
      );

      expect(freshmanStudent.isEligibleForGraduation()).toBe(false);
    });

    it('should determine if student is on probation', () => {
      const lowGPAStudent = Student.create(
        'STU001',
        personalInfo,
        new AcademicInfo(Major.COMPUTER_SCIENCE, 2, 1.5, new Date()),
        contactInfo,
      );

      expect(lowGPAStudent.isOnProbation()).toBe(true);

      const goodGPAStudent = Student.create(
        'STU002',
        personalInfo,
        new AcademicInfo(Major.COMPUTER_SCIENCE, 2, 3.0, new Date()),
        contactInfo,
      );

      expect(goodGPAStudent.isOnProbation()).toBe(false);
    });

    it('should determine if student is honor student', () => {
      const honorStudent = Student.create(
        'STU001',
        personalInfo,
        new AcademicInfo(Major.COMPUTER_SCIENCE, 2, 3.7, new Date()),
        contactInfo,
      );

      expect(honorStudent.isHonorStudent()).toBe(true);

      const regularStudent = Student.create(
        'STU002',
        personalInfo,
        new AcademicInfo(Major.COMPUTER_SCIENCE, 2, 3.0, new Date()),
        contactInfo,
      );

      expect(regularStudent.isHonorStudent()).toBe(false);
    });
  });

  describe('notes management', () => {
    it('should add notes successfully', () => {
      const student = Student.create(
        'STU001',
        personalInfo,
        academicInfo,
        contactInfo,
      );

      const updatedStudent = student.addNote('Excellent performance in math');

      expect(updatedStudent.notes).toContain('Excellent performance in math');
      expect(updatedStudent.notes.length).toBe(1);
    });

    it('should remove notes successfully', () => {
      const student = Student.create(
        'STU001',
        personalInfo,
        academicInfo,
        contactInfo,
      );

      const withNote = student.addNote('Test note');
      const withoutNote = withNote.removeNote(0);

      expect(withoutNote.notes.length).toBe(0);
    });

    it('should throw error for empty note', () => {
      const student = Student.create(
        'STU001',
        personalInfo,
        academicInfo,
        contactInfo,
      );

      expect(() => student.addNote('')).toThrow('Note cannot be empty');
      expect(() => student.addNote('   ')).toThrow('Note cannot be empty');
    });
  });
});