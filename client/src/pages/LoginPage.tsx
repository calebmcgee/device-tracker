import { type SubmitEvent, useState } from 'react';
import { login, type User } from '../api/auth';

type LoginPageProps = {
    onLogin: (user: User) => void;
};

export default function LoginPage({ onLogin }: LoginPageProps) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    async function handleSubmit(event: SubmitEvent) {
        event.preventDefault();
        setError('');
        try {
            const user = await login(username, password);
            onLogin(user);
        } catch (error) {
            setError((error as Error).message);
        }
    }

    return (
        <main>
            <h1>Device Tracker</h1>
            <form onSubmit={handleSubmit}>
                <label>
                    Username{' '}
                    <input
                        value={username}
                        onChange={(event) => setUsername(event.target.value)}
                        autoComplete="username"
                        required
                    />
                </label>{' '}
                <label>
                    Password{' '}
                    <input
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        autoComplete="current-password"
                        required
                    />
                </label>{' '}
                <button type="submit">Log in</button>
            </form>
            {error && <p role="alert">{error}</p>}
        </main>
    );
}
