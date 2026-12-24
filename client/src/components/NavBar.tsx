import { NavLink } from 'react-router';
import { type User } from '../api/auth';

type NavBarProps = {
    user: User;
    onLogout: () => void;
};

export default function NavBar({ user, onLogout }: NavBarProps) {
    return (
        <nav>
            <NavLink to="/devices">Devices</NavLink> <NavLink to="/carts">Carts</NavLink>{' '}
            <NavLink to="/students">Students</NavLink> <NavLink to="/repairs">Repairs</NavLink>{' '}
            {user.role === 'admin' && <NavLink to="/scan">Scan in</NavLink>}{' '}
            <span>
                Logged in as {user.username} ({user.role})
            </span>{' '}
            <button onClick={onLogout}>Log out</button>
        </nav>
    );
}
