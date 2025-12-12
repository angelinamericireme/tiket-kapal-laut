import client from './client';

export const login = async (email, password) => {
    const response = await client.post('/users/login', { email, password });
    return response.data;
};

export const register = async (data) => {
    const response = await client.post('/users/register', data);
    return response.data;
};
