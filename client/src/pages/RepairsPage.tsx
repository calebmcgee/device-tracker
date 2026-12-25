import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
    CATEGORIES,
    getRepairs,
    PRIORITIES,
    REPAIR_STATUSES,
    type Repair,
    type RepairChanges,
    updateRepair
} from '../api/repairs';
import SelectBox from '../components/SelectBox';

type RepairsPageProps = {
    isAdmin: boolean;
};

export default function RepairsPage({ isAdmin }: RepairsPageProps) {
    const [repairs, setRepairs] = useState<Repair[]>([]);
    const [status, setStatus] = useState('open');
    const [priority, setPriority] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let ignore = false;

        async function loadRepairs() {
            setLoading(true);
            try {
                const result = await getRepairs(status, priority);
                if (!ignore) {
                    setRepairs(result);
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

        loadRepairs();
        return () => {
            ignore = true;
        };
    }, [status, priority]);

    async function handleUpdate(id: number, changes: RepairChanges) {
        setError('');
        try {
            const updated = await updateRepair(id, changes);
            setRepairs((current) => current.map((repair) => (repair.id === id ? updated : repair)));
        } catch (error) {
            setError((error as Error).message);
        }
    }

    return (
        <main>
            <h1>Repairs</h1>
            <p>
                Status{' '}
                <SelectBox
                    label="Filter by status"
                    value={status}
                    options={REPAIR_STATUSES}
                    emptyLabel="All"
                    onChange={setStatus}
                />{' '}
                Priority{' '}
                <SelectBox
                    label="Filter by priority"
                    value={priority}
                    options={PRIORITIES}
                    emptyLabel="All"
                    onChange={setPriority}
                />
            </p>
            {error && <p role="alert">{error}</p>}
            <p>{loading ? 'Loading...' : `Repairs found: ${repairs.length}`}</p>
            <table>
                <thead>
                    <tr>
                        <th>Device</th>
                        <th>Damage</th>
                        <th>Category</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Reported</th>
                        <th>Finished</th>
                    </tr>
                </thead>
                <tbody>
                    {repairs.map((repair) => (
                        <tr key={repair.id}>
                            <td>
                                <Link to={`/devices/${repair.device_id}`}>{repair.asset_tag}</Link>
                            </td>
                            <td>{repair.damage_note}</td>
                            <td>
                                {isAdmin ? (
                                    <SelectBox
                                        label="Category"
                                        value={repair.category ?? ''}
                                        options={CATEGORIES}
                                        emptyLabel="Not set"
                                        onChange={(value) => handleUpdate(repair.id, { category: value || null })}
                                    />
                                ) : (
                                    (repair.category ?? 'Not set')
                                )}
                            </td>
                            <td>
                                {isAdmin ? (
                                    <SelectBox
                                        label="Priority"
                                        value={repair.priority ?? ''}
                                        options={PRIORITIES}
                                        emptyLabel="Not set"
                                        onChange={(value) => handleUpdate(repair.id, { priority: value || null })}
                                    />
                                ) : (
                                    (repair.priority ?? 'Not set')
                                )}
                            </td>
                            <td>
                                {isAdmin ? (
                                    <SelectBox
                                        label="Status"
                                        value={repair.status}
                                        options={REPAIR_STATUSES}
                                        onChange={(value) => handleUpdate(repair.id, { status: value })}
                                    />
                                ) : (
                                    repair.status
                                )}
                            </td>
                            <td>
                                {new Date(repair.created_at).toLocaleDateString()} by {repair.reported_by}
                            </td>
                            <td>{repair.resolved_at && new Date(repair.resolved_at).toLocaleDateString()}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </main>
    );
}
