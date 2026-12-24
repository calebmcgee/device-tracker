import { type SubmitEvent, useState } from 'react';
import { getStudents, type Student } from '../api/students';

type AssignDeviceFormProps = {
    onAssign: (studentId: number) => void;
};

export default function AssignDeviceForm({ onAssign }: AssignDeviceFormProps) {
    const [search, setSearch] = useState('');
    const [students, setStudents] = useState<Student[] | null>(null);
    const [error, setError] = useState('');

    async function handleSearch(event: SubmitEvent) {
        event.preventDefault();
        setError('');
        try {
            const result = await getStudents(search);
            setStudents(result.filter((student) => student.is_active));
        } catch (error) {
            setError((error as Error).message);
        }
    }

    return (
        <section>
            <h2>Assign to a student</h2>
            <form onSubmit={handleSearch}>
                <label>
                    Find student{' '}
                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Name or student number"
                        required
                    />
                </label>{' '}
                <button type="submit">Find</button>
            </form>
            {error && <p role="alert">{error}</p>}
            {students?.length === 0 && <p>No active students found</p>}
            <ul>
                {students?.map((student) => (
                    <li key={student.id}>
                        {student.first_name} {student.last_name} (grade {student.grade}
                        {student.student_number && `, ${student.student_number}`}){' '}
                        <button onClick={() => onAssign(student.id)}>Assign</button>
                    </li>
                ))}
            </ul>
        </section>
    );
}
