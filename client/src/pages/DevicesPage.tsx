import { type SubmitEvent, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { type Cart, getCarts } from '../api/carts';
import { type Device, getDevices, STATUSES } from '../api/devices';

export default function DevicesPage() {
    const [devices, setDevices] = useState<Device[]>([]);
    const [carts, setCarts] = useState<Cart[]>([]);
    const [searchText, setSearchText] = useState('');
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('');
    const [cart, setCart] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        getCarts()
            .then(setCarts)
            .catch((error: Error) => setError(error.message));
    }, []);

    useEffect(() => {
        let ignore = false;

        async function loadDevices() {
            setLoading(true);
            try {
                const result = await getDevices(search, status, cart);
                if (!ignore) {
                    setDevices(result);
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

        loadDevices();
        return () => {
            ignore = true;
        };
    }, [search, status, cart]);

    function handleSearch(event: SubmitEvent) {
        event.preventDefault();
        setSearch(searchText);
    }

    return (
        <main>
            <h1>Devices</h1>
            <form onSubmit={handleSearch}>
                <label>
                    Search{' '}
                    <input
                        type="search"
                        value={searchText}
                        onChange={(event) => setSearchText(event.target.value)}
                        placeholder="Asset tag, serial or student"
                    />
                </label>{' '}
                <button type="submit">Search</button>{' '}
                <label>
                    Status{' '}
                    <select value={status} onChange={(event) => setStatus(event.target.value)}>
                        <option value="">All</option>
                        {STATUSES.map((status) => (
                            <option key={status} value={status}>
                                {status}
                            </option>
                        ))}
                    </select>
                </label>{' '}
                <label>
                    Cart{' '}
                    <select value={cart} onChange={(event) => setCart(event.target.value)}>
                        <option value="">All</option>
                        {carts.map((cart) => (
                            <option key={cart.id} value={cart.cart_number}>
                                {cart.cart_number}
                            </option>
                        ))}
                    </select>
                </label>
            </form>
            {error && <p role="alert">{error}</p>}
            <p>{loading ? 'Loading...' : `Devices found: ${devices.length}`}</p>
            <table>
                <thead>
                    <tr>
                        <th>Asset tag</th>
                        <th>Serial</th>
                        <th>Brand</th>
                        <th>Model</th>
                        <th>Status</th>
                        <th>Cart label</th>
                        <th>Assigned to</th>
                    </tr>
                </thead>
                <tbody>
                    {devices.map((device) => (
                        <tr key={device.id}>
                            <td>
                                <Link to={`/devices/${device.id}`}>{device.asset_tag}</Link>
                            </td>
                            <td>{device.serial}</td>
                            <td>{device.brand}</td>
                            <td>{device.model}</td>
                            <td>{device.status}</td>
                            <td>{device.cart_number && `${device.cart_number}-${device.slot_number}`}</td>
                            <td>{device.assigned_to}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </main>
    );
}
