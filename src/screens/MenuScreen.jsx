import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiHome, FiLogOut } from 'react-icons/fi';
import { useAuth } from '../store/AuthContext';

const MenuCardItem = ({ icon: Icon, caption, onClick, color = 'bg-teal-600' }) => {
    return (
        <button
            onClick={onClick}
            className={`${color} text-white rounded-lg p-8 flex flex-col items-center justify-center gap-3 hover:opacity-90 transition-all shadow-md hover:shadow-lg`}
        >
            <Icon size={40} />
            <span className="font-semibold text-lg">{caption}</span>
        </button>
    );
};

const MenuScreen = () => {
    const navigate = useNavigate();
    const { logout } = useAuth();

    const handleLogout = () => {
        if (window.confirm('Are you sure you want to logout?')) {
            logout();
            navigate('/login', { replace: true });
        }
    };

    const handleDashboard = () => {
        navigate('/dashboard');
    };

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Header */}
            <div className="bg-teal-600 text-white py-8 px-6">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-white mb-4 hover:opacity-80"
                >
                    <FiArrowLeft size={20} /> Back
                </button>
                <h1 className="text-3xl font-bold">Menu</h1>
                <p className="text-teal-100 mt-1">Settings and options</p>
            </div>

            {/* Content */}
            <div className="max-w-4xl mx-auto px-6 py-12">
                <div className="grid grid-cols-2 gap-6">
                    <MenuCardItem
                        icon={FiHome}
                        caption="Dashboard"
                        onClick={handleDashboard}
                        color="bg-teal-600"
                    />
                    <MenuCardItem
                        icon={FiLogOut}
                        caption="Logout"
                        onClick={handleLogout}
                        color="bg-red-600"
                    />
                </div>

                {/* Version Info */}
                <div className="text-center mt-16 text-gray-500 text-sm">
                    <p>Version 1.0.0</p>
                    <p>Build 1</p>
                </div>
            </div>
        </div>
    );
};

export default MenuScreen;
