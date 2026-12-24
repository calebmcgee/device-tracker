import { type SubmitEvent, useState } from 'react';
import { STATUSES } from '../api/devices';

type StatusFormProps = {
    currentStatus: string;
    onChangeStatus: (status: string) => void;
};

export default function StatusForm({ currentStatus, onChangeStatus }: StatusFormProps) {
    const [status, setStatus] = useState(currentStatus);

    function handleSubmit(event: SubmitEvent) {
        event.preventDefault();
        onChangeStatus(status);
    }

    return (
        <form onSubmit={handleSubmit}>
            <h2>Change status</h2>
            <label>
                Status{' '}
                <select value={status} onChange={(event) => setStatus(event.target.value)}>
                    {STATUSES.map((status) => (
                        <option key={status} value={status}>
                            {status}
                        </option>
                    ))}
                </select>
            </label>{' '}
            <button type="submit" disabled={status === currentStatus}>
                Change status
            </button>
        </form>
    );
}
