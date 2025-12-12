import client from './client';

export const createTicket = async (data) => {
    // data: { user_id, subject, description }
    const response = await client.post('/tiket/pesan', data);
    return response.data;
};
