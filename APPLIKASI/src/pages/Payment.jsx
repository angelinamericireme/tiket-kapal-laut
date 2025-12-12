import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { createPayment, confirmPayment } from '../api/payment';
import { decrementSeat } from '../api/schedule';
import Navbar from '../components/Navbar';

const Payment = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { ticketData, scheduleData } = location.state || {}; // Get scheduleData

    // Form State
    const [fullName, setFullName] = useState('');
    const [identityNumber, setIdentityNumber] = useState('');
    const [phone, setPhone] = useState('');
    const [age, setAge] = useState('');
    const [gender, setGender] = useState('Pria');
    const [ticketClass, setTicketClass] = useState('EKONOMI');
    const [deck, setDeck] = useState('');
    const [bedNumber, setBedNumber] = useState('');
    const [method, setMethod] = useState('TUNAI');
    const [accountNumber, setAccountNumber] = useState('');

    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!ticketData) {
            alert("No ticket data found.");
            navigate('/');
        }
    }, [ticketData, navigate]);

    if (!ticketData) return null;

    const parseScheduleId = (desc) => {
        // Mock parsing assuming format: "Jadwal ID: 123, ..."
        const match = desc.match(/Jadwal ID: (\d+)/);
        return match ? match[1] : null;
    };

    const handlePay = async () => {
        // Validation
        if (!fullName || !identityNumber || !bedNumber || !phone || !age || !deck) {
            alert("Semua field (Nama, Identitas, Bed, Telepon, Umur, Deck) wajib diisi!");
            return;
        }
        if (method === 'TRANSFER' && !accountNumber) {
            alert("Nomor Rekening wajib diisi untuk Transfer Bank!");
            return;
        }

        setLoading(true);
        try {
            // 1. Create Payment
            const amount = scheduleData ? scheduleData.harga : 100000; // Use real price

            const res = await createPayment({
                ticket_id: ticketData.id,
                amount: amount,
                method: method
            });

            // 2. Auto Confirm
            await confirmPayment(res.payment_id);

            // 3. Decrement Availability
            const scheduleId = parseScheduleId(ticketData.description);
            if (scheduleId) {
                try {
                    await decrementSeat(scheduleId);
                } catch (e) {
                    console.error("Failed to decrement seat:", e);
                }
            }

            // Success Message
            alert("Pembayaran dikonfirmasi!");

            // Navigate after 1 second
            setTimeout(() => {
                navigate(`/ticket/${ticketData.id}`, {
                    state: {
                        extraDetails: {
                            fullName,
                            identityNumber,
                            phone,
                            age,
                            gender,
                            ticketClass,
                            deck,
                            bedNumber,
                            method,
                            accountNumber,
                            scheduleData
                        }
                    }
                });
            }, 1000);

        } catch (err) {
            console.error(err);
            alert("Pembayaran Gagal: " + (err.response?.data?.error || err.message));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="container mx-auto p-4 max-w-md">
                <h1 className="text-2xl font-bold mb-6 text-center">Pembayaran</h1>

                <div className="bg-white p-6 rounded shadow-md mb-6">
                    <h3 className="text-lg font-semibold mb-4">Detail Tiket</h3>
                    <p className="text-gray-600 text-sm mb-4">ID: {ticketData.id}</p>
                    <p className="text-gray-800 mb-2 font-medium">{ticketData.subject}</p>
                    <p className="text-gray-800 font-bold">Harga: Rp {(scheduleData?.harga || 100000).toLocaleString()}</p>
                </div>

                <div className="bg-white p-6 rounded shadow-md">
                    <h3 className="text-lg font-semibold mb-4">Data Penumpang</h3>
                    
                    {/* Form Fields */}
                    <div className="space-y-4 mb-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Nama Lengkap (Sesuai KTP)</label>
                            <input
                                type="text"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                className="mt-1 block w-full p-2 border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Masukkan nama"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Nomor Identitas (NIK/KTP)</label>
                             <input
                                type="text"
                                value={identityNumber}
                                onChange={(e) => setIdentityNumber(e.target.value)}
                                className="mt-1 block w-full p-2 border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Contoh: 3171..."
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Nomor Telepon</label>
                                <input
                                    type="text"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    className="mt-1 block w-full p-2 border rounded-md shadow-sm focus:ring-blue-500"
                                    placeholder="08..."
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Usia</label>
                                <input
                                    type="number"
                                    value={age}
                                    onChange={(e) => setAge(e.target.value)}
                                    className="mt-1 block w-full p-2 border rounded-md shadow-sm focus:ring-blue-500"
                                    placeholder="Tahun"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                             <div>
                                <label className="block text-sm font-medium text-gray-700">Jenis Kelamin</label>
                                <select
                                    value={gender}
                                    onChange={(e) => setGender(e.target.value)}
                                    className="mt-1 block w-full p-2 border rounded-md shadow-sm focus:ring-blue-500"
                                >
                                    <option value="Pria">Pria</option>
                                    <option value="Wanita">Wanita</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Kelas</label>
                                <select
                                    value={ticketClass}
                                    onChange={(e) => setTicketClass(e.target.value)}
                                    className="mt-1 block w-full p-2 border rounded-md shadow-sm focus:ring-blue-500"
                                >
                                    <option value="EKONOMI">EKONOMI</option>
                                    <option value="VIP">VIP</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                             <div>
                                <label className="block text-sm font-medium text-gray-700">Deck</label>
                                <input
                                    type="text"
                                    value={deck}
                                    onChange={(e) => setDeck(e.target.value)}
                                    className="mt-1 block w-full p-2 border rounded-md shadow-sm focus:ring-blue-500"
                                    placeholder="Contoh: 4"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">No. Bed</label>
                                <input
                                    type="text"
                                    value={bedNumber}
                                    onChange={(e) => setBedNumber(e.target.value)}
                                    className="mt-1 block w-full p-2 border rounded-md shadow-sm focus:ring-blue-500"
                                    placeholder="A-12"
                                />
                            </div>
                        </div>
                    </div>

                    <h3 className="text-lg font-semibold mb-2">Metode Pembayaran</h3>
                    <div className="flex gap-4 mb-4">
                        <label className={`flex-1 p-3 border rounded cursor-pointer text-center transition-colors ${method === 'TUNAI' ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-200' : 'hover:bg-gray-50'}`}>
                            <input type="radio" name="method" value="TUNAI" checked={method === 'TUNAI'} onChange={(e) => setMethod(e.target.value)} className="hidden" />
                            <div className="font-medium">Tunai</div>
                            <div className="text-xs text-gray-500 mt-1">Bayar di loket</div>
                        </label>
                        <label className={`flex-1 p-3 border rounded cursor-pointer text-center transition-colors ${method === 'TRANSFER' ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-200' : 'hover:bg-gray-50'}`}>
                            <input type="radio" name="method" value="TRANSFER" checked={method === 'TRANSFER'} onChange={(e) => setMethod(e.target.value)} className="hidden" />
                            <div className="font-medium">Transfer Bank</div>
                            <div className="text-xs text-gray-500 mt-1">Via ATM/Mobile</div>
                        </label>
                    </div>

                    {method === 'TRANSFER' && (
                        <div className="mb-6 animate-fade-in-down">
                            <label className="block text-sm font-medium text-gray-700">Nomor Rekening</label>
                            <input
                                type="text"
                                value={accountNumber}
                                onChange={(e) => setAccountNumber(e.target.value)}
                                className="mt-1 block w-full p-2 border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                                placeholder="1234567890"
                            />
                        </div>
                    )}

                    <button
                        onClick={handlePay}
                        disabled={loading}
                        className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition-colors disabled:opacity-50"
                    >
                        {loading ? 'Memproses...' : 'Konfirmasi Pembayaran'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Payment;
