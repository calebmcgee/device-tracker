import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { getStudent, type StudentDetails, type StudentFields, updateStudent } from '../api/students';
import StudentForm from '../components/StudentForm';

type StudentPageProps = {
    isAdmin: boolean;
};

export default function StudentPage({ isAdmin }: StudentPageProps) {
    const { id = '' } = useParams();
    const [student, setStudent] = useState<StudentDetails | null>(null);
    const [editing, setEditing] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        let ignore = false;

        getStudent(id)
            .then((result) => {
                if (!ignore) {
                    setStudent(result);
                }
            })
            .catch((error: Error) => {
                if (!ignore) {
                    setError(error.message);
                }
            });

        return () => {
            ignore = true;
        };
    }, [id]);

    if (!student) {
        return <main>{error ? <p role="alert">{error}</p> : <p>Loading...</p>}</main>;
    }

    const studentId = student.id;

    async function handleEdit(fields: StudentFields) {
        setMessage('');
        setError('');
        try {
            const result = await updateStudent(studentId, fields);
            setStudent(result);
            setMessage('Student updated');
            setEditing(false);
        } catch (error) {
            setError((error as Error).message);
        }
    }

    return (
        <main>
            <Link to="/students">Back to students</Link>
            <h1>
                {student.first_name} {student.last_name}
            </h1>
            {message && <p role="status">{message}</p>}
            {error && <p role="alert">{error}</p>}
            <ul>
                <li>Student number: {student.student_number ?? 'None'}</li>
                <li>Grade: {student.grade}</li>
                <li>Active: {student.is_active ? 'Yes' : 'No'}</li>
            </ul>
            {isAdmin &&
                (editing ? (
                    <StudentForm student={student} onSave={handleEdit} onCancel={() => setEditing(false)} />
                ) : (
                    <button onClick={() => setEditing(true)}>Edit</button>
                ))}
            <h2>Loans</h2>
            {student.loans.length === 0 && <p>No loans yet</p>}
            <ul>
                {student.loans.map((loan) => (
                    <li key={loan.id}>
                        <Link to={`/devices/${loan.device_id}`}>{loan.asset_tag}</Link>:{' '}
                        {new Date(loan.loaned_at).toLocaleDateString()} to{' '}
                        {loan.returned_at ? new Date(loan.returned_at).toLocaleDateString() : 'now'}
                    </li>
                ))}
            </ul>
        </main>
    );
}
