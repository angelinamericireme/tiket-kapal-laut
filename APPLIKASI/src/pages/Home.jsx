import { useEffect, useState } from 'react';
import { getSchedules } from '../api/schedule';
import { createTicket } from '../api/ticket';
import Navbar from '../components/Navbar';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

const Home = () => {
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const SHIP_NAMES = {
        'KPL-001': 'KM. GUNUNG DEMPO',
        'KPL-002': 'KM. DOBONSOLO',
        'KPL-003': 'KM. SINABUNG',
        'KPL-004': 'KM. LABOBAR',
        'KPL-005': 'KM. DOROLONDA',
        'KPL-006': 'KM. KELUD',
        'KPL-007': 'KM. CIREMAI',
        'KPL-008': 'KM. LAMBELU',
        'KPL-009': 'KM. TIDAR',
        'KPL-010': 'KM. BUKIT RAYA'
    };

    useEffect(() => {
        const fetchSchedules = async () => {
            try {
                const data = await getSchedules();
                setSchedules(data);
            } catch (err) {
                setError('Failed to fetch schedules');
            } finally {
                setLoading(false);
            }
        };

        fetchSchedules();
    }, []);

    const handleOrder = async (schedule) => {
        const token = localStorage.getItem('token');
        let userId;

        if (token) {
            try {
                const decoded = jwtDecode(token);
                userId = decoded.sub;
            } catch (e) {
                userId = `guest-${Date.now()}`;
            }
        } else {
            userId = `guest-${Date.now()}`;
        }

        try {
            // Buat Tiket
            const ticketData = {
                user_id: userId,
                subject: `Tiket Kapal: ${schedule.asal} - ${schedule.tujuan}`,
                description: `Jadwal ID: ${schedule.id}, Tanggal: ${schedule.tanggal_berangkat}, Jam: ${schedule.jam_berangkat}, Harga: ${schedule.harga}`,
                priority: 'high'
            };

            const result = await createTicket(ticketData);

            // Fix: Construct the ticket object properly since backend only returns ticket_id
            const createdTicket = {
                ...ticketData,
                id: result.ticket_id
            };

            // Navigate to Payment Page, passing the Ticket Result AND Scheduler Info
            navigate('/payment', {
                state: {
                    ticketData: createdTicket,
                    scheduleData: {
                        ...schedule,
                        nama_kapal_resolved: SHIP_NAMES[schedule.idkapal] || schedule.idkapal || "KM. GUNUNG DEMPO"
                    }
                }
            });

        } catch (err) {
            console.error(err);
            alert('Gagal memesan tiket.');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="container mx-auto p-4">
                <h1 className="text-3xl font-bold mb-6 text-center text-gray-800">Jadwal Kapal</h1>

                {loading && <p className="text-center">Loading...</p>}
                {error && <p className="text-center text-red-500">{error}</p>}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {schedules.map((schedule) => (
                        <div key={schedule.id} className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
                            <div className="flex justify-between items-center mb-4">
                                <div>
                                    <h3 className="text-xl font-semibold text-blue-600">{schedule.asal} &rarr; {schedule.tujuan}</h3>
                                    <p className="text-sm font-bold text-gray-500 mt-1">
                                        {SHIP_NAMES[schedule.idkapal] || schedule.idkapal || "KM. GUNUNG DEMPO"}
                                    </p>
                                </div>
                                <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded">
                                    Rp {schedule.harga.toLocaleString()}
                                </span>
                            </div>
                            <div className="text-gray-600 space-y-2">
                                <p><strong>Berangkat:</strong> {new Date(schedule.tanggal_berangkat).toLocaleDateString()} | {schedule.jam_berangkat}</p>
                                {/* Calculate Arrival: Date + 2 Days, Time fixed 02:00 */}
                                <p><strong>Tiba:</strong> {new Date(new Date(schedule.tanggal_berangkat).getTime() + 2 * 24 * 60 * 60 * 1000).toLocaleDateString()} | 02:00</p>
                                <p><strong>Kursi Tersedia:</strong> {schedule.available_seats}</p>
                            </div>
                            <button
                                onClick={() => handleOrder(schedule)}
                                className="mt-4 w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition-colors">
                                Pesan Tiket
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Home;
