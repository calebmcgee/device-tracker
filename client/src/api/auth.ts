import { request } from './request';

export type User = {
    id: number;
    username: string;
    role: 'admin' | 'guest';
};

export function login(username: string, password: string): Promise<User> {
    return request('/auth/login', 'POST', { username, password });
}

export function logout(): Promise<void> {
    return request('/auth/logout', 'POST');
}

export function getCurrentUser(): Promise<User> {
    return request('/auth/me');
}
