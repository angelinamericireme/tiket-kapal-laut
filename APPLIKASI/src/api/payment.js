import client from './client';

// Payment
export const createPayment = async (data) => {
    // data: { ticket_id, amount, method }
    const response = await client.post('/payment/create', data);
    return response.data;
};

export const confirmPayment = async (paymentId) => {
    const response = await client.post('/payment/confirm', { payment_id: paymentId });
    return response.data;
};

export const getPaymentStatus = async (paymentId) => {
    const response = await client.get(`/payment/status/${paymentId}`);
    return response.data;
};

// Notification
export const getUserNotifications = async (userId) => {
    const response = await client.get(`/notify/user/${userId}`);
    return response.data;
};
