import { type SubmitEvent, useState } from 'react';
import { type Device, type DeviceFields } from '../api/devices';

type EditDeviceFormProps = {
    device: Device;
    onSave: (fields: DeviceFields) => void;
    onCancel: () => void;
};

export default function EditDeviceForm({ device, onSave, onCancel }: EditDeviceFormProps) {
    const [assetTag, setAssetTag] = useState(device.asset_tag);
    const [serial, setSerial] = useState(device.serial);
    const [itemType, setItemType] = useState(device.item_type ?? '');
    const [brand, setBrand] = useState(device.brand ?? '');
    const [model, setModel] = useState(device.model ?? '');
    const [description, setDescription] = useState(device.description ?? '');
    const [purchaseDate, setPurchaseDate] = useState(device.purchase_date ?? '');
    const [isEnrolled, setIsEnrolled] = useState(device.is_enrolled);

    function handleSubmit(event: SubmitEvent) {
        event.preventDefault();
        onSave({
            asset_tag: assetTag,
            serial,
            item_type: itemType || null,
            brand: brand || null,
            model: model || null,
            description: description || null,
            purchase_date: purchaseDate || null,
            is_enrolled: isEnrolled
        });
    }

    return (
        <form onSubmit={handleSubmit}>
            <h2>Edit device</h2>
            <p>
                <label>
                    Asset tag <input value={assetTag} onChange={(event) => setAssetTag(event.target.value)} required />
                </label>
            </p>
            <p>
                <label>
                    Serial <input value={serial} onChange={(event) => setSerial(event.target.value)} required />
                </label>
            </p>
            <p>
                <label>
                    Item type <input value={itemType} onChange={(event) => setItemType(event.target.value)} />
                </label>
            </p>
            <p>
                <label>
                    Brand <input value={brand} onChange={(event) => setBrand(event.target.value)} />
                </label>
            </p>
            <p>
                <label>
                    Model <input value={model} onChange={(event) => setModel(event.target.value)} />
                </label>
            </p>
            <p>
                <label>
                    Description <input value={description} onChange={(event) => setDescription(event.target.value)} />
                </label>
            </p>
            <p>
                <label>
                    Purchase date{' '}
                    <input type="date" value={purchaseDate} onChange={(event) => setPurchaseDate(event.target.value)} />
                </label>
            </p>
            <p>
                <label>
                    <input
                        type="checkbox"
                        checked={isEnrolled}
                        onChange={(event) => setIsEnrolled(event.target.checked)}
                    />{' '}
                    Enrolled
                </label>
            </p>
            <button type="submit">Save</button>{' '}
            <button type="button" onClick={onCancel}>
                Cancel
            </button>
        </form>
    );
}
