import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { getCurrentUser, logout, type User } from './api/auth';
import NavBar from './components/NavBar';
import CartPage from './pages/CartPage';
import CartsPage from './pages/CartsPage';
import DevicePage from './pages/DevicePage';
import DevicesPage from './pages/DevicesPage';
import LoginPage from './pages/LoginPage';
import RepairsPage from './pages/RepairsPage';
import ScanPage from './pages/ScanPage';
import StudentPage from './pages/StudentPage';
import StudentsPage from './pages/StudentsPage';

export default function App() {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getCurrentUser()
            .then(setUser)
            .catch(() => setUser(null))
            .finally(() => setLoading(false));
    }, []);

    async function handleLogout() {
        try {
            await logout();
            setUser(null);
        } catch (error) {
            alert((error as Error).message);
        }
    }

    if (loading) {
        return <p>Loading...</p>;
    }
    if (!user) {
        return <LoginPage onLogin={setUser} />;
    }
    const isAdmin = user.role === 'admin';
    return (
        <>
            <NavBar user={user} onLogout={handleLogout} />
            <Routes>
                <Route path="/" element={<Navigate to="/devices" replace />} />
                <Route path="/devices" element={<DevicesPage />} />
                <Route path="/devices/:id" element={<DevicePage isAdmin={isAdmin} />} />
                <Route path="/carts" element={<CartsPage isAdmin={isAdmin} />} />
                <Route path="/carts/:id" element={<CartPage isAdmin={isAdmin} />} />
                <Route path="/students" element={<StudentsPage isAdmin={isAdmin} />} />
                <Route path="/students/:id" element={<StudentPage isAdmin={isAdmin} />} />
                <Route path="/repairs" element={<RepairsPage isAdmin={isAdmin} />} />
                {isAdmin && <Route path="/scan" element={<ScanPage />} />}
                <Route path="*" element={<p>Page not found</p>} />
            </Routes>
        </>
    );
}
