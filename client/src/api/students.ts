import { request } from './request';

export type Student = {
    id: number;
    student_number: string | null;
    first_name: string;
    last_name: string;
    grade: number;
    is_active: boolean;
};

export type StudentLoan = {
    id: number;
    device_id: number;
    asset_tag: string;
    serial: string;
    loaned_at: string;
    returned_at: string | null;
};

export type StudentDetails = Student & { loans: StudentLoan[] };

export type StudentFields = Omit<Student, 'id'>;

export function getStudents(search: string): Promise<Student[]> {
    const params = new URLSearchParams({ search });
    return request(`/students?${params}`);
}

export function getStudent(id: string): Promise<StudentDetails> {
    return request(`/students/${id}`);
}

export function createStudent(fields: StudentFields): Promise<StudentDetails> {
    return request('/students', 'POST', fields);
}

export function updateStudent(id: number, fields: StudentFields): Promise<StudentDetails> {
    return request(`/students/${id}`, 'PATCH', fields);
}
