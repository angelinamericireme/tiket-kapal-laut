import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
    const navigate = useNavigate();
    const token = localStorage.getItem('token');

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    return (
        <nav className="bg-blue-600 p-4 text-white shadow-md">
            <div className="container mx-auto flex justify-between items-center">
                <Link to="/" className="text-xl font-bold">Tiket Kapal</Link>
                <div className="space-x-4">
                    {token ? (
                        <>
                            <Link to="/" className="hover:text-blue-200">Jadwal</Link>
                            <button onClick={handleLogout} className="hover:text-blue-200">Logout</button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="hover:text-green-200">Login</Link>
                            <Link to="/register" className="hover:text-blue-200">Register</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
