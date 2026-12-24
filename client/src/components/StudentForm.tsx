import { type SubmitEvent, useState } from 'react';
import { type Student, type StudentFields } from '../api/students';

const GRADES = [9, 10, 11, 12];

type StudentFormProps = {
    student?: Student;
    onSave: (fields: StudentFields) => void;
    onCancel: () => void;
};

export default function StudentForm({ student, onSave, onCancel }: StudentFormProps) {
    const [firstName, setFirstName] = useState(student?.first_name ?? '');
    const [lastName, setLastName] = useState(student?.last_name ?? '');
    const [studentNumber, setStudentNumber] = useState(student?.student_number ?? '');
    const [grade, setGrade] = useState(student?.grade ?? 9);
    const [isActive, setIsActive] = useState(student?.is_active ?? true);

    function handleSubmit(event: SubmitEvent) {
        event.preventDefault();
        onSave({
            first_name: firstName,
            last_name: lastName,
            student_number: studentNumber || null,
            grade,
            is_active: isActive
        });
    }

    return (
        <form onSubmit={handleSubmit}>
            <h2>{student ? 'Edit student' : 'Add student'}</h2>
            <p>
                <label>
                    First name{' '}
                    <input value={firstName} onChange={(event) => setFirstName(event.target.value)} required />
                </label>
            </p>
            <p>
                <label>
                    Last name <input value={lastName} onChange={(event) => setLastName(event.target.value)} required />
                </label>
            </p>
            <p>
                <label>
                    Student number{' '}
                    <input value={studentNumber} onChange={(event) => setStudentNumber(event.target.value)} />
                </label>
            </p>
            <p>
                <label>
                    Grade{' '}
                    <select value={grade} onChange={(event) => setGrade(Number(event.target.value))}>
                        {GRADES.map((grade) => (
                            <option key={grade} value={grade}>
                                {grade}
                            </option>
                        ))}
                    </select>
                </label>
            </p>
            {student && (
                <p>
                    <label>
                        <input
                            type="checkbox"
                            checked={isActive}
                            onChange={(event) => setIsActive(event.target.checked)}
                        />{' '}
                        Active
                    </label>
                </p>
            )}
            <button type="submit">Save</button>{' '}
            <button type="button" onClick={onCancel}>
                Cancel
            </button>
        </form>
    );
}
