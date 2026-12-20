import bcrypt from 'bcrypt';
import pool from './pool';

type DeviceModel = { itemType: string; brand: string; model: string };
type Damage = { note: string; category: string | null; priority: string | null };

const firstNames: string[] = [
    'Maya', 
    'Jordan', 
    'Alex', 
    'Riley', 
    'Sam', 
    'Taylor', 
    'Casey', 
    'Morgan', 
    'Avery', 
    'Quinn'
];

const lastNames: string[] = [
    'Testwell',
    'Sample',
    'Demo',
    'Mockson',
    'Placeholder',
    'Fakeman',
    'Example',
    'Dummy',
    'Seedly',
    'Trial'
];

const deviceModels: DeviceModel[] = [
    { itemType: 'Chromebook', brand: 'Dell', model: 'Chromebook 3100' },
    { itemType: 'Chromebook', brand: 'HP', model: 'Chromebook 11 G9' },
    { itemType: 'Laptop', brand: 'Lenovo', model: 'ThinkPad L13' },
    { itemType: 'Hotspot', brand: 'T-Mobile', model: 'T10' }
];

const devicesPerCart: number[] = [30, 28, 28, 27, 27, 26, 26, 25, 23, 0];
const totalDevices = 250;

const damages: Damage[] = [
    { note: 'Screen is cracked in the top corner', category: 'screen', priority: 'high' },
    { note: 'Missing the E and R keys', category: 'keyboard', priority: 'medium' },
    { note: 'Battery dies after 20 minutes', category: 'battery', priority: 'medium' },
    { note: 'Charger only works when held at an angle', category: 'charging', priority: 'high' },
    { note: 'Small crack in the lid', category: 'case', priority: 'low' },
    { note: 'Screen flickers when the lid moves', category: 'screen', priority: 'medium' },
    { note: 'Juice spilled on the keyboard, half the keys are dead', category: 'keyboard', priority: 'high' },
    { note: 'Will not turn on unless plugged in', category: 'battery', priority: 'high' },
    { note: 'Stuck on the update screen', category: 'software', priority: 'medium' },
    { note: 'Hinge is loose', category: 'case', priority: 'low' },
    { note: 'Charging port is bent', category: 'charging', priority: 'high' },
    { note: 'student said it fell off the desk, lines all over the display', category: null, priority: null },
    { note: 'space bar sticks sometimes', category: null, priority: null },
    { note: 'gets really hot and shuts off', category: null, priority: null },
    { note: 'wont connect to wifi', category: null, priority: null }
];

function daysAgo(days: number): Date {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date;
}

function getStatus(deviceId: number): string {
    if (deviceId > 240 && deviceId <= 245) return 'retired';
    if (deviceId % 25 === 0) return 'broken';
    if (deviceId % 50 === 7) return 'missing';
    return 'working';
}

async function seed(): Promise<void> {
    const { DATABASE_URL, SEED_ADMIN_PASSWORD, SEED_GUEST_PASSWORD, NODE_ENV } = process.env;

    if (!DATABASE_URL || !SEED_ADMIN_PASSWORD || !SEED_GUEST_PASSWORD) {
        throw new Error('DATABASE_URL, SEED_ADMIN_PASSWORD and SEED_GUEST_PASSWORD must be set in .env');
    }
    if (new URL(DATABASE_URL).hostname !== 'localhost' || NODE_ENV === 'production') {
        throw new Error('Seeding deletes all data, so it only runs on a local development database');
    }

    const adminHash = await bcrypt.hash(SEED_ADMIN_PASSWORD, 10);
    const guestHash = await bcrypt.hash(SEED_GUEST_PASSWORD, 10);
    const client = await pool.connect();

    try {
        await client.query('BEGIN');
        await client.query('TRUNCATE users, students, carts, devices, loans, status_history, repairs RESTART IDENTITY');

        await client.query('INSERT INTO users (username, password_hash, role) VALUES ($1, $2, $3), ($4, $5, $6)', [
            'admin',
            adminHash,
            'admin',
            'guest',
            guestHash,
            'guest'
        ]);

        for (let i = 0; i < 100; i++) {
            await client.query(
                'INSERT INTO students (student_number, first_name, last_name, grade, is_active) VALUES ($1, $2, $3, $4, $5)',
                [`S${1001 + i}`, firstNames[i % 10], lastNames[Math.floor(i / 10)], 9 + (i % 4), i < 95]
            );
        }

        for (let i = 0; i < devicesPerCart.length; i++) {
            await client.query('INSERT INTO carts (cart_number, room_number) VALUES ($1, $2)', [
                19 + i,
                String(101 + i)
            ]);
        }

        const slots: { cartId: number | null; slotNumber: number | null }[] = [];
        devicesPerCart.forEach((count, index) => {
            for (let slot = 1; slot <= count; slot++) {
                slots.push({ cartId: index + 1, slotNumber: slot });
            }
        });
        while (slots.length < totalDevices) {
            slots.push({ cartId: null, slotNumber: null });
        }

        const workingIds: number[] = [];
        for (let id = 1; id <= totalDevices; id++) {
            const { itemType, brand, model } = deviceModels[id % deviceModels.length];
            const { cartId, slotNumber } = slots[id - 1];
            const status = getStatus(id);

            await client.query(
                `INSERT INTO devices
                    (asset_tag, serial, item_type, brand, model, purchase_date, is_enrolled, status, cart_id, slot_number)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
                [
                    String(9000000 + id),
                    `TEST${String(id).padStart(4, '0')}`,
                    itemType,
                    brand,
                    model,
                    '2024-07-15',
                    id % 10 !== 0,
                    status,
                    cartId,
                    slotNumber
                ]
            );

            if (status === 'working') {
                workingIds.push(id);
            } else {
                await client.query(
                    'INSERT INTO status_history (device_id, changed_by, old_status, new_status, changed_at) VALUES ($1, 1, $2, $3, $4)',
                    [id, 'working', status, daysAgo(10)]
                );
            }
        }

        for (let i = 0; i < 20; i++) {
            await client.query(
                'INSERT INTO loans (device_id, student_id, loaned_at, returned_at) VALUES ($1, $2, $3, $4)',
                [workingIds[i * 5], 81 + i, daysAgo(120), daysAgo(60)]
            );
        }

        const openLoanIds = [7, 57];
        for (let i = 0; i < 38; i++) {
            openLoanIds.push(workingIds[i * 5]);
        }
        for (let i = 0; i < openLoanIds.length; i++) {
            await client.query('INSERT INTO loans (device_id, student_id, loaned_at) VALUES ($1, $2, $3)', [
                openLoanIds[i],
                i + 1,
                daysAgo(30)
            ]);
        }

        for (let i = 0; i < damages.length; i++) {
            const { note, category, priority } = damages[i];
            const isFixed = i < 5;
            const deviceId = isFixed ? i + 1 : (i - 4) * 25;

            await client.query(
                `INSERT INTO repairs
                    (device_id, reported_by, damage_note, category, priority, status, created_at, resolved_at)
                VALUES ($1, 1, $2, $3, $4, $5, $6, $7)`,
                [
                    deviceId,
                    note,
                    category,
                    priority,
                    isFixed ? 'done' : i < 8 ? 'in_progress' : 'open',
                    daysAgo(isFixed ? 50 : 10),
                    isFixed ? daysAgo(45) : null
                ]
            );

            if (isFixed) {
                await client.query(
                    `INSERT INTO status_history (device_id, changed_by, old_status, new_status, changed_at)
                    VALUES ($1, 1, 'working', 'broken', $2), ($1, 1, 'broken', 'working', $3)`,
                    [deviceId, daysAgo(50), daysAgo(45)]
                );
            }
        }

        await client.query('COMMIT');
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
}

seed()
    .then(() => console.log('Database seeded'))
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(() => pool.end());
