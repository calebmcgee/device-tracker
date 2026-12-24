import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { type CartDetails, deleteCart, getCart } from '../api/carts';

type CartPageProps = {
    isAdmin: boolean;
};

export default function CartPage({ isAdmin }: CartPageProps) {
    const { id = '' } = useParams();
    const [cart, setCart] = useState<CartDetails | null>(null);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        let ignore = false;

        getCart(id)
            .then((result) => {
                if (!ignore) {
                    setCart(result);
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

    if (!cart) {
        return <main>{error ? <p role="alert">{error}</p> : <p>Loading...</p>}</main>;
    }

    const { id: cartId, cart_number: cartNumber } = cart;

    async function handleDelete() {
        if (!window.confirm(`Delete cart ${cartNumber}? This cannot be undone.`)) {
            return;
        }
        setError('');
        try {
            await deleteCart(cartId);
            navigate('/carts');
        } catch (error) {
            setError((error as Error).message);
        }
    }

    return (
        <main>
            <Link to="/carts">Back to carts</Link>
            <h1>Cart {cart.cart_number}</h1>
            {error && <p role="alert">{error}</p>}
            {isAdmin && <button onClick={handleDelete}>Delete cart</button>}
            <p>Room: {cart.room_number ?? 'None'}</p>
            <p>
                Devices: {cart.devices.length} of {cart.max_capacity}
            </p>
            <table>
                <thead>
                    <tr>
                        <th>Slot</th>
                        <th>Asset tag</th>
                        <th>Serial</th>
                        <th>Brand</th>
                        <th>Model</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    {cart.devices.map((device) => (
                        <tr key={device.id}>
                            <td>{device.slot_number}</td>
                            <td>
                                <Link to={`/devices/${device.id}`}>{device.asset_tag}</Link>
                            </td>
                            <td>{device.serial}</td>
                            <td>{device.brand}</td>
                            <td>{device.model}</td>
                            <td>{device.status}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </main>
    );
}
