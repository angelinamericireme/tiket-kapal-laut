import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import Navbar from '../components/Navbar';
import { jwtDecode } from 'jwt-decode';

const MyTickets = () => {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const fetchTickets = async () => {
            const token = localStorage.getItem('token');
            let userId;

            // 1. Try to get User ID from Token
            if (token) {
                try {
                    const decoded = jwtDecode(token);
                    userId = decoded.sub;
                } catch (e) {
                    console.error("Invalid token", e);
                }
            }

            // 2. If no token, check if we stored a Guest ID (Logic to be added in Home/Payment to store this)
            // For now, if no ID, show empty or ask to login
            if (!userId) {
                // Check localStorage for last guest id? For now let's just say "Please Login"
                // Or maybe the user manually enters it? 
                // Let's stick to Logged In users for "My History" primarily for now as requested.
                setError("Silakan login untuk melihat riwayat pesanan Anda.");
                setLoading(false);
                return;
            }

            try {
                // Endpoint: /tiket/user/:user_id
                const res = await client.get(`/tiket/user/${userId}`);
                setTickets(res.data);
            } catch (err) {
                console.error(err);
                setError('Gagal memuat riwayat tiket.');
            } finally {
                setLoading(false);
            }
        };

        fetchTickets();
    }, []);

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="container mx-auto p-4 max-w-4xl">
                <h1 className="text-3xl font-bold mb-6 text-gray-800">Riwayat Pesanan</h1>

                {loading && <p className="text-center">Loading...</p>}
                {error && (
                    <div className="text-center">
                        <p className="text-red-500 mb-4">{error}</p>
                        <button
                            onClick={() => navigate('/login')}
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                        >
                            Login
                        </button>
                    </div>
                )}

                {!loading && !error && tickets.length === 0 && (
                    <p className="text-center text-gray-500">Belum ada tiket yang dipesan.</p>
                )}

                <div className="space-y-4">
                    {tickets.map((ticket) => (
                        <div
                            key={ticket.id}
                            className="bg-white p-6 rounded-lg shadow hover:shadow-md cursor-pointer transition-shadow border-l-4 border-blue-600"
                            onClick={() => navigate(`/ticket/${ticket.id}`, {
                                state: {
                                    // We might not have full schedule data here if backend doesn't join, 
                                    // but TicketDetail fetches by ID anyway. 
                                    // However, TicketDetail expects 'extraDetails' for dynamic display.
                                    // We might need to refactor TicketDetail to fetch schedule if missing.
                                    // For now, let's just go there.
                                }
                            })}
                        >
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="font-bold text-lg text-blue-900">{ticket.subject}</h3>
                                    <p className="text-sm text-gray-500 font-mono mt-1">ID: {ticket.id}</p>
                                    <p className="text-sm text-gray-600 mt-2">{ticket.description.split(',')[0]} ...</p>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${ticket.status === 'confirmed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                    }`}>
                                    {ticket.status.toUpperCase()}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default MyTickets;
