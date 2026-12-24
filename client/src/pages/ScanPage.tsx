import { type KeyboardEvent, type SubmitEvent, useRef, useState } from 'react';
import { Link } from 'react-router';
import { createDevice, type Device } from '../api/devices';

export default function ScanPage() {
    const [assetTag, setAssetTag] = useState('');
    const [serial, setSerial] = useState('');
    const [added, setAdded] = useState<Device[]>([]);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const assetTagInput = useRef<HTMLInputElement>(null);
    const serialInput = useRef<HTMLInputElement>(null);

    function handleAssetTagKeyDown(event: KeyboardEvent) {
        if (event.key === 'Enter') {
            event.preventDefault();
            if (assetTag) {
                serialInput.current?.select();
            }
        }
    }

    async function handleSubmit(event: SubmitEvent) {
        event.preventDefault();
        if (saving) {
            return;
        }
        setSaving(true);
        setError('');
        try {
            const device = await createDevice(assetTag, serial);
            setAdded([device, ...added]);
            setAssetTag('');
            setSerial('');
        } catch (error) {
            setError((error as Error).message);
        }
        setSaving(false);
        assetTagInput.current?.select();
    }

    return (
        <main>
            <h1>Scan in devices</h1>
            <p>Scan the asset tag, then the serial. The device saves after the second scan.</p>
            <form onSubmit={handleSubmit}>
                <label>
                    Asset tag{' '}
                    <input
                        ref={assetTagInput}
                        value={assetTag}
                        onChange={(event) => setAssetTag(event.target.value)}
                        onKeyDown={handleAssetTagKeyDown}
                        autoComplete="off"
                        autoFocus
                        required
                    />
                </label>{' '}
                <label>
                    Serial{' '}
                    <input
                        ref={serialInput}
                        value={serial}
                        onChange={(event) => setSerial(event.target.value)}
                        autoComplete="off"
                        required
                    />
                </label>{' '}
                <button type="submit">Add device</button>
            </form>
            {error && <p role="alert">Not saved: {error}</p>}
            <h2>Added this session: {added.length}</h2>
            <ul>
                {added.map((device) => (
                    <li key={device.id}>
                        <Link to={`/devices/${device.id}`}>{device.asset_tag}</Link> ({device.serial})
                    </li>
                ))}
            </ul>
        </main>
    );
}
