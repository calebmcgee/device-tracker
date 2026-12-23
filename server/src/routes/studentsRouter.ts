import { Router } from 'express';
import { createStudent, getStudent, getStudents, updateStudent } from '../controllers/studentsController';
import { requireAdmin } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
    createStudentRules,
    listStudentsRules,
    studentIdRules,
    updateStudentRules
} from '../validators/studentsValidators';

const studentsRouter = Router();

studentsRouter.get('/', listStudentsRules, validate, getStudents);
studentsRouter.get('/:id', studentIdRules, validate, getStudent);
studentsRouter.post('/', requireAdmin, createStudentRules, validate, createStudent);
studentsRouter.patch('/:id', requireAdmin, studentIdRules, updateStudentRules, validate, updateStudent);

export default studentsRouter;
