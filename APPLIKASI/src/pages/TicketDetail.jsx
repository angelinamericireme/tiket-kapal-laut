import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import client from '../api/client';
import { jsPDF } from "jspdf";
import 'jspdf-autotable';
import QRCode from 'qrcode';

const TicketDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const [ticket, setTicket] = useState(null);
    const [loading, setLoading] = useState(true);
    const [qrCodeUrl, setQrCodeUrl] = useState('');

    // Get extra details passed from Payment page
    const { extraDetails } = location.state || {};
    const hasDownloadedRef = useRef(false);

    // Derived Data
    const schedule = extraDetails?.scheduleData || {};

    // Fix: Use resolved ship name from Home.jsx mapping, or fallback
    const shipName = schedule.nama_kapal_resolved || schedule.nama_kapal || (schedule.id ? "KM. GUNUNG DEMPO" : "KM. KELIMUTU");

    const departDate = schedule.tanggal_berangkat ? new Date(schedule.tanggal_berangkat).toLocaleDateString() : new Date().toLocaleDateString();
    const departTime = schedule.jam_berangkat || "19:00";

    // Calculate Arrival (Mock: +2 Days, +5 Hours)
    const arrivalDateObj = schedule.tanggal_berangkat ? new Date(schedule.tanggal_berangkat) : new Date();
    arrivalDateObj.setDate(arrivalDateObj.getDate() + 2);
    const arrivalDate = arrivalDateObj.toLocaleDateString();
    const arrivalTime = "02:00";

    const price = schedule.harga ? schedule.harga : 100000;
    const adminFee = 0;
    const totalPrice = price + adminFee;

    useEffect(() => {
        const fetchTicket = async () => {
            try {
                const res = await client.get(`/tiket/${id}`);
                setTicket(res.data);
                // Generate Real QR
                const qrUrl = await QRCode.toDataURL(res.data.id);
                setQrCodeUrl(qrUrl);
            } catch (err) {
                console.error(err);
                alert("Gagal memuat tiket");
            } finally {
                setLoading(false);
            }
        };
        fetchTicket();
    }, [id]);

    useEffect(() => {
        if (ticket && extraDetails && !hasDownloadedRef.current && qrCodeUrl) {
            setTimeout(() => {
                generatePDF();
                hasDownloadedRef.current = true;
            }, 500);
        }
    }, [ticket, extraDetails, qrCodeUrl]);

    const generatePDF = () => {
        if (!ticket || !qrCodeUrl) return;

        const doc = new jsPDF();

        // 1. QR Code Area (Real)
        doc.addImage(qrCodeUrl, 'PNG', 10, 10, 40, 40);

        doc.setFontSize(14);
        doc.text("Kode Booking:", 60, 20);
        doc.setFont("courier", "bold");
        doc.text(ticket.id.slice(0, 8).toUpperCase(), 60, 28);
        doc.setFont("helvetica", "normal");

        // 2. Info Headers
        doc.setFontSize(10);

        // Column Left
        doc.text("Pemesanan", 10, 70);
        doc.text("Nomor Telp Pemesan", 10, 80); doc.text(`: ${extraDetails?.phone || '-'}`, 60, 80);
        doc.text("Waktu Cetak", 10, 85); doc.text(`: ${new Date().toLocaleString()}`, 60, 85);

        // Column Right
        doc.text("Jadwal Keberangkatan", 110, 70);
        doc.text("Kapal", 110, 80); doc.text(`: ${shipName}`, 160, 80);
        doc.text("Kelas", 110, 85); doc.text(`: ${extraDetails?.ticketClass || 'EKONOMI'}`, 160, 85);
        doc.text("Tgl / Jam Berangkat", 110, 90); doc.text(`: ${departDate} | ${departTime}`, 160, 90);
        doc.text("Tgl / Jam Tiba", 110, 95); doc.text(`: ${arrivalDate} | ${arrivalTime}`, 160, 95);
        doc.text("Embarkasi", 110, 100); doc.text(`: ${schedule.asal || ticket.subject.split('-')[0] || 'JAKARTA'}`, 160, 100);
        doc.text("Debarkasi", 110, 105); doc.text(`: ${schedule.tujuan || ticket.subject.split('-')[1] || 'SURABAYA'}`, 160, 105);

        // 3. Table Header
        let y = 120;
        doc.setFillColor(240, 240, 240);
        doc.rect(10, y, 190, 10, 'F');
        doc.rect(10, y, 190, 10, 'S');

        doc.setFontSize(8);
        doc.text("No", 12, y + 6);
        doc.text("Nama Penumpang", 20, y + 6);
        doc.text("Nomor Identitas", 60, y + 6);
        doc.text("Jenis Kelamin", 90, y + 6);
        doc.text("Kategori", 115, y + 6);
        doc.text("Deck", 130, y + 6);
        doc.text("Bed", 140, y + 6);
        doc.text("Harga", 160, y + 6);
        doc.text("Total", 180, y + 6);

        // Table Content
        y += 10;
        doc.rect(10, y, 190, 15);
        doc.text("1", 12, y + 8);
        doc.text(extraDetails?.fullName || "Guest", 20, y + 8);
        doc.text(extraDetails?.identityNumber || "-", 60, y + 8);
        doc.text(extraDetails?.gender || "Pria", 90, y + 8);
        doc.text(extraDetails?.ticketClass || "EKONOMI", 115, y + 8);
        doc.text(extraDetails?.deck || "4", 130, y + 8);
        doc.text(extraDetails?.bedNumber || "-", 140, y + 8);
        doc.text(price.toLocaleString(), 160, y + 8);
        doc.text(totalPrice.toLocaleString(), 180, y + 8);

        // Footer Total
        y += 15;
        doc.rect(10, y, 190, 8);
        doc.text("TOTAL", 150, y + 5);
        doc.text(totalPrice.toLocaleString(), 180, y + 5);

        doc.save(`E-Ticket-${id.slice(0, 5)}.pdf`);
    };

    const handleEmail = () => {
        alert("Tiket telah dikirim ke email Anda!");
    };

    if (loading) return <p className="text-center mt-10">Loading...</p>;
    if (!ticket) return <p className="text-center mt-10">Tiket tidak ditemukan</p>;

    return (
        <div className="min-h-screen bg-gray-100 p-8 flex justify-center">
            <Navbar />

            <div className="bg-white p-8 max-w-5xl w-full shadow-lg text-gray-800 font-sans mt-16">

                {/* Header Section */}
                <div className="flex justify-between items-start mb-12">
                    <div className="flex gap-4">
                        {/* Real QR */}
                        {qrCodeUrl && (
                            <img src={qrCodeUrl} alt="QR Code" className="w-32 h-32 border-4 border-black p-2" />
                        )}
                        <div>
                            <h2 className="text-xl font-bold mb-1">Kode Booking:</h2>
                            <p className="text-3xl font-mono font-bold tracking-widest">{ticket.id.slice(0, 8).toUpperCase()}</p>
                        </div>
                    </div>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-12 mb-8">
                    {/* Left Column */}
                    <div>
                        <h3 className="font-bold mb-4 border-b pb-1">Pemesanan</h3>
                        <table className="w-full text-sm">
                            <tbody>
                                <tr>
                                    <td className="py-1 w-40 text-gray-600">Nomor Telp Pemesan</td>
                                    <td className="font-medium">{extraDetails?.phone || '-'}</td>
                                </tr>
                                <tr>
                                    <td className="py-1 text-gray-600">Waktu Cetak</td>
                                    <td className="font-medium">{new Date().toLocaleString()}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    {/* Right Column */}
                    <div>
                        <h3 className="font-bold mb-4 border-b pb-1">Jadwal Keberangkatan</h3>
                        <table className="w-full text-sm">
                            <tbody>
                                <tr>
                                    <td className="py-1 w-40 text-gray-600">Kapal</td>
                                    <td className="font-medium uppercase">{shipName}</td>
                                </tr>
                                <tr>
                                    <td className="py-1 text-gray-600">Kelas</td>
                                    <td className="font-medium uppercase">{extraDetails?.ticketClass || 'EKONOMI'}</td>
                                </tr>
                                <tr>
                                    <td className="py-1 text-gray-600">Tgl / Jam Berangkat</td>
                                    <td className="font-medium">{departDate} | {departTime}</td>
                                </tr>
                                <tr>
                                    <td className="py-1 text-gray-600">Tgl / Jam Tiba</td>
                                    <td className="font-medium">{arrivalDate} | {arrivalTime}</td>
                                </tr>
                                <tr>
                                    <td className="py-1 text-gray-600">Embarkasi</td>
                                    <td className="font-medium uppercase">{schedule.asal || ticket.subject.split('-')[0]}</td>
                                </tr>
                                <tr>
                                    <td className="py-1 text-gray-600">Debarkasi</td>
                                    <td className="font-medium uppercase">{schedule.tujuan || ticket.subject.split('-')[1]}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Passenger Table */}
                <div className="border border-gray-400 mb-8">
                    <table className="w-full text-sm text-center">
                        <thead className="bg-gray-100 border-b border-gray-400 font-bold">
                            <tr>
                                <th className="p-2 border-r border-gray-400">No</th>
                                <th className="p-2 border-r border-gray-400">Nama Penumpang</th>
                                <th className="p-2 border-r border-gray-400">Nomor Identitas</th>
                                <th className="p-2 border-r border-gray-400">Jenis Kelamin</th>
                                <th className="p-2 border-r border-gray-400">Kategori</th>
                                <th className="p-2 border-r border-gray-400">Usia</th>
                                <th className="p-2 border-r border-gray-400">Deck</th>
                                <th className="p-2 border-r border-gray-400">Bed</th>
                                <th className="p-2 border-r border-gray-400">Harga Tiket</th>
                                <th className="p-2 border-r border-gray-400">Biaya Admin</th>
                                <th className="p-2">Total Harga</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td className="p-3 border-r border-gray-400">1</td>
                                <td className="p-3 border-r border-gray-400 font-bold text-left">{extraDetails?.fullName}</td>
                                <td className="p-3 border-r border-gray-400">{extraDetails?.identityNumber || '-'}</td>
                                <td className="p-3 border-r border-gray-400">{extraDetails?.gender}</td>
                                <td className="p-3 border-r border-gray-400">{extraDetails?.ticketClass}</td>
                                <td className="p-3 border-r border-gray-400">{extraDetails?.age}</td>
                                <td className="p-3 border-r border-gray-400">{extraDetails?.deck}</td>
                                <td className="p-3 border-r border-gray-400 font-bold">{extraDetails?.bedNumber}</td>
                                <td className="p-3 border-r border-gray-400">{price.toLocaleString()}</td>
                                <td className="p-3 border-r border-gray-400">{adminFee.toLocaleString()}</td>
                                <td className="p-3 font-bold">{totalPrice.toLocaleString()}</td>
                            </tr>
                        </tbody>
                        <tfoot className="border-t border-gray-400 font-bold">
                            <tr>
                                <td colSpan="10" className="p-2 text-right border-r border-gray-400">TOTAL</td>
                                <td className="p-2">{totalPrice.toLocaleString()}</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>

                {/* Actions */}
                <div className="flex gap-4 justify-end no-print">
                    <button
                        onClick={handleEmail}
                        className="bg-gray-800 text-white px-6 py-2 rounded hover:bg-gray-700"
                    >
                        Kirim Email
                    </button>
                    <button
                        onClick={() => navigate('/')}
                        className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
                    >
                        Selesai
                    </button>
                </div>

                <p className="text-center text-gray-400 text-xs mt-8">Tiket ini digenerate otomatis oleh sistem.</p>
            </div>
        </div>
    );
};

export default TicketDetail;
