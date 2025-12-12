import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

const API_URL = 'http://127.0.0.1:3000/api';

async function run() {
    try {
        console.log('--- Starting Verification (127.0.0.1) ---');

        // 1. Register
        const email = `testuser_${Date.now()}@example.com`;
        const password = 'password123';
        console.log(`1. Registering user: ${email}`);

        try {
            await axios.post(`${API_URL}/users/register`, {
                nama: 'Test User',
                email: email,
                password: password,
                phone: '08123456789'
            });
            console.log('   [SUCCESS] Registered');
        } catch (e) {
            console.error('   [FAILED] Register:', e.response?.data || e.message);
            process.exit(1);
        }

        // 2. Login
        console.log('2. Logging in...');
        let token;
        try {
            const res = await axios.post(`${API_URL}/users/login`, {
                email: email,
                password: password
            });
            token = res.data.token;
            console.log('   [SUCCESS] Logged in. Token obtained.');
        } catch (e) {
            console.error('   [FAILED] Login:', e.response?.data || e.message);
            process.exit(1);
        }

        // 3. Get Schedules
        console.log('3. Fetching Schedules...');
        let schedule;
        try {
            const res = await axios.get(`${API_URL}/jadwal/schedules`);
            if (res.data.length > 0) {
                schedule = res.data[0];
                console.log(`   [SUCCESS] Schedules fetched. Found ${res.data.length} schedules.`);
            } else {
                console.warn('   [WARN] No schedules found.');
            }
        } catch (e) {
            console.error('   [FAILED] Fetch Schedules:', e.response?.data || e.message);
            process.exit(1);
        }

        console.log('--- Verification Complete: ALL SUCCESS ---');

    } catch (err) {
        console.error('Global Error:', err);
    }
}

run();
