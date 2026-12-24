import { type SubmitEvent, useState } from 'react';

type MoveDeviceFormProps = {
    inCart: boolean;
    onMove: (cart: string, slot: string) => void;
    onRemove: () => void;
};

export default function MoveDeviceForm({ inCart, onMove, onRemove }: MoveDeviceFormProps) {
    const [cart, setCart] = useState('');
    const [slot, setSlot] = useState('');

    function handleSubmit(event: SubmitEvent) {
        event.preventDefault();
        onMove(cart, slot);
    }

    return (
        <form onSubmit={handleSubmit}>
            <h2>Move</h2>
            <label>
                Cart{' '}
                <input type="number" min="1" value={cart} onChange={(event) => setCart(event.target.value)} required />
            </label>{' '}
            <label>
                Slot{' '}
                <input type="number" min="1" value={slot} onChange={(event) => setSlot(event.target.value)} required />
            </label>{' '}
            <button type="submit">Move</button>{' '}
            {inCart && (
                <button type="button" onClick={onRemove}>
                    Take out of cart
                </button>
            )}
        </form>
    );
}
