import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import {
    assignDevice,
    changeStatus,
    type DeviceDetails,
    type DeviceFields,
    getDevice,
    moveDevice,
    removeFromCart,
    returnDevice,
    updateDevice
} from '../api/devices';
import { createRepair } from '../api/repairs';
import { askToConfirm } from '../api/request';
import AssignDeviceForm from '../components/AssignDeviceForm';
import EditDeviceForm from '../components/EditDeviceForm';
import MoveDeviceForm from '../components/MoveDeviceForm';
import ReportDamageForm from '../components/ReportDamageForm';
import StatusForm from '../components/StatusForm';

type DevicePageProps = {
    isAdmin: boolean;
};

export default function DevicePage({ isAdmin }: DevicePageProps) {
    const { id = '' } = useParams();
    const [device, setDevice] = useState<DeviceDetails | null>(null);
    const [editing, setEditing] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        let ignore = false;

        getDevice(id)
            .then((result) => {
                if (!ignore) {
                    setDevice(result);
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

    async function save(action: () => Promise<DeviceDetails>, successMessage: string): Promise<boolean> {
        setMessage('');
        setError('');
        try {
            const result = await action();
            setDevice(result);
            setMessage(successMessage);
            return true;
        } catch (error) {
            setError((error as Error).message);
            return false;
        }
    }

    if (!device) {
        return <main>{error ? <p role="alert">{error}</p> : <p>Loading...</p>}</main>;
    }

    const deviceId = device.id;

    async function handleEdit(fields: DeviceFields) {
        const saved = await save(() => updateDevice(deviceId, fields), 'Device updated');
        if (saved) {
            setEditing(false);
        }
    }

    async function handleReport(damageNote: string, markBroken: boolean): Promise<boolean> {
        let sortedAs = '';
        const saved = await save(async () => {
            const repair = await createRepair(deviceId, damageNote, markBroken);
            if (repair.category && repair.priority) {
                sortedAs = `${repair.category}, ${repair.priority} priority`;
            }
            return getDevice(id);
        }, 'Damage reported');
        if (saved && sortedAs) {
            setMessage(`Damage reported: ${sortedAs}`);
        }
        return saved;
    }

    return (
        <main>
            <Link to="/devices">Back to devices</Link>
            <h1>Device {device.asset_tag}</h1>
            {message && <p role="status">{message}</p>}
            {error && <p role="alert">{error}</p>}
            <ul>
                <li>Serial: {device.serial}</li>
                <li>Status: {device.status}</li>
                <li>Cart label: {device.cart_number ? `${device.cart_number}-${device.slot_number}` : 'None'}</li>
                <li>Assigned to: {device.assigned_to ?? 'Nobody'}</li>
                <li>Item type: {device.item_type}</li>
                <li>Brand: {device.brand}</li>
                <li>Model: {device.model}</li>
                <li>Description: {device.description}</li>
                <li>Purchase date: {device.purchase_date}</li>
                <li>Enrolled: {device.is_enrolled ? 'Yes' : 'No'}</li>
            </ul>
            {isAdmin && (
                <>
                    {editing ? (
                        <EditDeviceForm device={device} onSave={handleEdit} onCancel={() => setEditing(false)} />
                    ) : (
                        <button onClick={() => setEditing(true)}>Edit</button>
                    )}
                    {device.assigned_to ? (
                        <section>
                            <h2>Return</h2>
                            <button onClick={() => save(() => returnDevice(deviceId), 'Device returned')}>
                                Return from {device.assigned_to}
                            </button>
                        </section>
                    ) : (
                        device.status === 'working' && (
                            <AssignDeviceForm
                                onAssign={(studentId) =>
                                    save(
                                        () => askToConfirm((confirm) => assignDevice(deviceId, studentId, confirm)),
                                        'Device assigned'
                                    )
                                }
                            />
                        )
                    )}
                    <MoveDeviceForm
                        inCart={device.cart_number !== null}
                        onMove={(cart, slot) =>
                            save(
                                () => askToConfirm((confirm) => moveDevice(deviceId, cart, slot, confirm)),
                                'Device moved'
                            )
                        }
                        onRemove={() => save(() => removeFromCart(deviceId), 'Device taken out of its cart')}
                    />
                    <StatusForm
                        key={device.status}
                        currentStatus={device.status}
                        onChangeStatus={(status) => save(() => changeStatus(deviceId, status), 'Status changed')}
                    />
                    <ReportDamageForm onReport={handleReport} />
                </>
            )}
            <h2>Status history</h2>
            {device.history.length === 0 && <p>No changes yet</p>}
            <ul>
                {device.history.map((change) => (
                    <li key={change.id}>
                        {new Date(change.changed_at).toLocaleString()}: {change.old_status ?? 'none'} to{' '}
                        {change.new_status} by {change.changed_by}
                    </li>
                ))}
            </ul>
        </main>
    );
}
