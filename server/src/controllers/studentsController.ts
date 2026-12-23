import { type Request, type Response } from 'express';
import { matchedData } from 'express-validator';
import * as studentsService from '../services/studentsService';

export async function getStudents(req: Request, res: Response): Promise<void> {
    const { search = null } = matchedData(req);

    const students = await studentsService.getAllStudents(search);
    res.json(students);
}

export async function getStudent(req: Request, res: Response): Promise<void> {
    const { id } = matchedData(req);

    const student = await studentsService.getStudentById(id);
    if (!student) {
        res.status(404).json({ error: 'Student not found' });
        return;
    }
    res.json(student);
}

export async function createStudent(req: Request, res: Response): Promise<void> {
    const { student_number = null, first_name, last_name, grade } = matchedData(req);

    const student = await studentsService.createStudent(student_number, first_name, last_name, grade);
    if (!student) {
        res.status(409).json({ error: `Student number ${student_number} already exists` });
        return;
    }
    res.status(201).json(student);
}

export async function updateStudent(req: Request, res: Response): Promise<void> {
    const { id } = matchedData(req, { locations: ['params'] });
    const changes = matchedData<studentsService.StudentChanges>(req, { locations: ['body'] });

    if (Object.keys(changes).length === 0) {
        res.status(400).json({ error: 'Send at least one field to change' });
        return;
    }

    const result = await studentsService.updateStudent(id, changes);
    if (result === 'not_found') {
        res.status(404).json({ error: 'Student not found' });
        return;
    }
    if (result === 'duplicate_number') {
        res.status(409).json({ error: `Student number ${changes.student_number} already exists` });
        return;
    }
    res.json(result);
}
