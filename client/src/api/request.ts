export class ApiError extends Error {
    canConfirm: boolean;

    constructor(message: string, canConfirm: boolean) {
        super(message);
        this.canConfirm = canConfirm;
    }
}

export async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
    const response = await fetch(`/api${path}`, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
        throw new ApiError(data?.error ?? 'Could not reach the server', Boolean(data?.existing));
    }
    return data;
}

export async function askToConfirm<T>(action: (confirm: boolean) => Promise<T>): Promise<T> {
    try {
        return await action(false);
    } catch (error) {
        if (error instanceof ApiError && error.canConfirm && window.confirm(`${error.message}. Continue anyway?`)) {
            return action(true);
        }
        throw error;
    }
}
