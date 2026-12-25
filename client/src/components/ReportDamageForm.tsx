import { type SubmitEvent, useState } from 'react';

type ReportDamageFormProps = {
    onReport: (damageNote: string, markBroken: boolean) => Promise<boolean>;
};

export default function ReportDamageForm({ onReport }: ReportDamageFormProps) {
    const [damageNote, setDamageNote] = useState('');
    const [markBroken, setMarkBroken] = useState(false);
    const [saving, setSaving] = useState(false);

    async function handleSubmit(event: SubmitEvent) {
        event.preventDefault();
        setSaving(true);
        const saved = await onReport(damageNote, markBroken);
        setSaving(false);
        if (saved) {
            setDamageNote('');
            setMarkBroken(false);
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <h2>Report damage</h2>
            <p>
                <label>
                    What is wrong?{' '}
                    <textarea value={damageNote} onChange={(event) => setDamageNote(event.target.value)} required />
                </label>
            </p>
            <p>
                <label>
                    <input
                        type="checkbox"
                        checked={markBroken}
                        onChange={(event) => setMarkBroken(event.target.checked)}
                    />{' '}
                    Also mark this device as broken
                </label>
            </p>
            <button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Report damage'}
            </button>
        </form>
    );
}
