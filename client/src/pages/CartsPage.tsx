import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { type Cart, createCart, getCarts } from '../api/carts';
import AddCartForm from '../components/AddCartForm';

type CartsPageProps = {
    isAdmin: boolean;
};

export default function CartsPage({ isAdmin }: CartsPageProps) {
    const [carts, setCarts] = useState<Cart[]>([]);
    const [adding, setAdding] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        getCarts()
            .then(setCarts)
            .catch((error: Error) => setError(error.message))
            .finally(() => setLoading(false));
    }, []);

    async function handleAdd(cartNumber: string, roomNumber: string, maxCapacity: string) {
        setError('');
        try {
            const cart = await createCart(cartNumber, roomNumber, maxCapacity);
            navigate(`/carts/${cart.id}`);
        } catch (error) {
            setError((error as Error).message);
        }
    }

    return (
        <main>
            <h1>Carts</h1>
            {error && <p role="alert">{error}</p>}
            {isAdmin &&
                (adding ? (
                    <AddCartForm onAdd={handleAdd} onCancel={() => setAdding(false)} />
                ) : (
                    <button onClick={() => setAdding(true)}>Add cart</button>
                ))}
            {loading && <p>Loading...</p>}
            <table>
                <thead>
                    <tr>
                        <th>Cart</th>
                        <th>Room</th>
                        <th>Devices</th>
                        <th>Max capacity</th>
                    </tr>
                </thead>
                <tbody>
                    {carts.map((cart) => (
                        <tr key={cart.id}>
                            <td>
                                <Link to={`/carts/${cart.id}`}>{cart.cart_number}</Link>
                            </td>
                            <td>{cart.room_number}</td>
                            <td>{cart.device_count}</td>
                            <td>{cart.max_capacity}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </main>
    );
}
