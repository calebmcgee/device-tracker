import { DatabaseError } from 'pg';
import pool, { UNIQUE_VIOLATION } from '../db/pool';

type Student = {
    id: number;
    student_number: string | null;
    first_name: string;
    last_name: string;
    grade: number;
    is_active: boolean;
};

type StudentLoan = {
    id: number;
    device_id: number;
    asset_tag: string;
    serial: string;
    loaned_at: Date;
    returned_at: Date | null;
};

type StudentWithLoans = Student & { loans: StudentLoan[] };

export type StudentChanges = Partial<Omit<Student, 'id'>>;

type UpdateResult = StudentWithLoans | 'not_found' | 'duplicate_number';

export async function getAllStudents(search: string | null): Promise<Student[]> {
    const result = await pool.query<Student>(
        `SELECT id, student_number, first_name, last_name, grade, is_active
        FROM students
        WHERE $1::text IS NULL
            OR student_number ILIKE '%' || $1 || '%'
            OR first_name || ' ' || last_name ILIKE '%' || $1 || '%'
        ORDER BY last_name, first_name, id`,
        [search]
    );
    return result.rows;
}

export async function getStudentById(id: number): Promise<StudentWithLoans | null> {
    const studentResult = await pool.query<Student>(
        'SELECT id, student_number, first_name, last_name, grade, is_active FROM students WHERE id = $1',
        [id]
    );
    if (studentResult.rows.length === 0) {
        return null;
    }

    const loansResult = await pool.query<StudentLoan>(
        `SELECT loans.id, device_id, asset_tag, serial, loaned_at, returned_at
        FROM loans
        JOIN devices ON devices.id = loans.device_id
        WHERE student_id = $1
        ORDER BY returned_at IS NULL DESC, loaned_at DESC`,
        [id]
    );
    return { ...studentResult.rows[0], loans: loansResult.rows };
}

export async function createStudent(
    studentNumber: string | null,
    firstName: string,
    lastName: string,
    grade: number
): Promise<StudentWithLoans | null> {
    const result = await pool.query<{ id: number }>(
        `INSERT INTO students (student_number, first_name, last_name, grade)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT DO NOTHING
        RETURNING id`,
        [studentNumber, firstName, lastName, grade]
    );
    if (result.rows.length === 0) {
        return null;
    }
    return getStudentById(result.rows[0].id);
}

export async function updateStudent(id: number, changes: StudentChanges): Promise<UpdateResult> {
    const current = await getStudentById(id);
    if (!current) {
        return 'not_found';
    }

    const updated = { ...current, ...changes };
    try {
        await pool.query(
            `UPDATE students
            SET student_number = $1, first_name = $2, last_name = $3, grade = $4, is_active = $5
            WHERE id = $6`,
            [updated.student_number, updated.first_name, updated.last_name, updated.grade, updated.is_active, id]
        );
    } catch (error) {
        if (error instanceof DatabaseError && error.code === UNIQUE_VIOLATION) {
            return 'duplicate_number';
        }
        throw error;
    }
    return (await getStudentById(id)) ?? 'not_found';
}
