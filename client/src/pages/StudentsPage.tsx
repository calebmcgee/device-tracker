import { type SubmitEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { createStudent, getStudents, type Student, type StudentFields } from '../api/students';
import StudentForm from '../components/StudentForm';

type StudentsPageProps = {
    isAdmin: boolean;
};

export default function StudentsPage({ isAdmin }: StudentsPageProps) {
    const [students, setStudents] = useState<Student[]>([]);
    const [searchText, setSearchText] = useState('');
    const [search, setSearch] = useState('');
    const [adding, setAdding] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        let ignore = false;

        async function loadStudents() {
            setLoading(true);
            try {
                const result = await getStudents(search);
                if (!ignore) {
                    setStudents(result);
                    setError('');
                }
            } catch (error) {
                if (!ignore) {
                    setError((error as Error).message);
                }
            }
            if (!ignore) {
                setLoading(false);
            }
        }

        loadStudents();
        return () => {
            ignore = true;
        };
    }, [search]);

    function handleSearch(event: SubmitEvent) {
        event.preventDefault();
        setSearch(searchText);
    }

    async function handleAdd(fields: StudentFields) {
        setError('');
        try {
            const student = await createStudent(fields);
            navigate(`/students/${student.id}`);
        } catch (error) {
            setError((error as Error).message);
        }
    }

    return (
        <main>
            <h1>Students</h1>
            {error && <p role="alert">{error}</p>}
            {isAdmin &&
                (adding ? (
                    <StudentForm onSave={handleAdd} onCancel={() => setAdding(false)} />
                ) : (
                    <button onClick={() => setAdding(true)}>Add student</button>
                ))}
            <form onSubmit={handleSearch}>
                <label>
                    Search{' '}
                    <input
                        type="search"
                        value={searchText}
                        onChange={(event) => setSearchText(event.target.value)}
                        placeholder="Name or student number"
                    />
                </label>{' '}
                <button type="submit">Search</button>
            </form>
            <p>{loading ? 'Loading...' : `Students found: ${students.length}`}</p>
            <table>
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Student number</th>
                        <th>Grade</th>
                        <th>Active</th>
                    </tr>
                </thead>
                <tbody>
                    {students.map((student) => (
                        <tr key={student.id}>
                            <td>
                                <Link to={`/students/${student.id}`}>
                                    {student.first_name} {student.last_name}
                                </Link>
                            </td>
                            <td>{student.student_number}</td>
                            <td>{student.grade}</td>
                            <td>{student.is_active ? 'Yes' : 'No'}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </main>
    );
}
