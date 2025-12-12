import client from './client';

export const getSchedules = async (params) => {
    const response = await client.get('/jadwal/schedules', { params });
    return response.data;
};

export const decrementSeat = async (scheduleId) => {
    const response = await client.post(`/jadwal/schedules/${scheduleId}/decrement`);
    return response.data;
};
