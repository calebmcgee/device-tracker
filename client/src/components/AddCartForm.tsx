import { type SubmitEvent, useState } from 'react';

type AddCartFormProps = {
    onAdd: (cartNumber: string, roomNumber: string, maxCapacity: string) => void;
    onCancel: () => void;
};

export default function AddCartForm({ onAdd, onCancel }: AddCartFormProps) {
    const [cartNumber, setCartNumber] = useState('');
    const [roomNumber, setRoomNumber] = useState('');
    const [maxCapacity, setMaxCapacity] = useState('30');

    function handleSubmit(event: SubmitEvent) {
        event.preventDefault();
        onAdd(cartNumber, roomNumber, maxCapacity);
    }

    return (
        <form onSubmit={handleSubmit}>
            <h2>Add cart</h2>
            <p>
                <label>
                    Cart number{' '}
                    <input
                        type="number"
                        min="1"
                        value={cartNumber}
                        onChange={(event) => setCartNumber(event.target.value)}
                        required
                    />
                </label>
            </p>
            <p>
                <label>
                    Room <input value={roomNumber} onChange={(event) => setRoomNumber(event.target.value)} />
                </label>
            </p>
            <p>
                <label>
                    Max capacity{' '}
                    <input
                        type="number"
                        min="1"
                        value={maxCapacity}
                        onChange={(event) => setMaxCapacity(event.target.value)}
                        required
                    />
                </label>
            </p>
            <button type="submit">Save</button>{' '}
            <button type="button" onClick={onCancel}>
                Cancel
            </button>
        </form>
    );
}
