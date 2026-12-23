import pool from '../db/pool';
import { type DeviceWithHistory, getDeviceById } from './devicesService';
import { getStudentById } from './studentsService';

type LoanedDevice = { id: number; asset_tag: string; serial: string };

type AssignResult =
    | { device: DeviceWithHistory | null }
    | { problem: 'device_not_found' }
    | { problem: 'device_not_working'; status: string }
    | { problem: 'already_assigned' }
    | { problem: 'student_not_found' }
    | { problem: 'student_inactive' }
    | { problem: 'student_has_device'; studentName: string; existing: LoanedDevice };

type ReturnResult = DeviceWithHistory | null | 'not_assigned';

export async function assignDevice(deviceId: number, studentId: number, confirm: boolean): Promise<AssignResult> {
    const device = await getDeviceById(deviceId);
    if (!device) {
        return { problem: 'device_not_found' };
    }
    if (device.student_id !== null) {
        return { problem: 'already_assigned' };
    }
    if (device.status !== 'working') {
        return { problem: 'device_not_working', status: device.status };
    }

    const student = await getStudentById(studentId);
    if (!student) {
        return { problem: 'student_not_found' };
    }
    if (!student.is_active) {
        return { problem: 'student_inactive' };
    }

    const openLoan = student.loans.find((loan) => loan.returned_at === null);
    if (openLoan && !confirm) {
        return {
            problem: 'student_has_device',
            studentName: `${student.first_name} ${student.last_name}`,
            existing: { id: openLoan.device_id, asset_tag: openLoan.asset_tag, serial: openLoan.serial }
        };
    }

    const result = await pool.query(
        'INSERT INTO loans (device_id, student_id) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING id',
        [deviceId, studentId]
    );
    if (result.rows.length === 0) {
        return { problem: 'already_assigned' };
    }
    return { device: await getDeviceById(deviceId) };
}

export async function returnDevice(deviceId: number): Promise<ReturnResult> {
    const result = await pool.query(
        `UPDATE loans SET returned_at = CURRENT_TIMESTAMP
        WHERE device_id = $1 AND returned_at IS NULL
        RETURNING id`,
        [deviceId]
    );

    const device = await getDeviceById(deviceId);
    if (device && result.rows.length === 0) {
        return 'not_assigned';
    }
    return device;
}
