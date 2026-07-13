import React, { useState } from 'react';
import { useAuth } from '../store/AuthContext';
import { useNavigate } from 'react-router-dom';
import API from '../api';
import toast, { Toaster } from 'react-hot-toast';
import { FiPhone, FiLock } from 'react-icons/fi';
import axios from 'axios';

const LoginScreen = () => {
    const [phoneNumber, setPhoneNumber] = useState('');
    const [otp, setOtp] = useState('');
    const [step, setStep] = useState('PHONE'); // PHONE or OTP
    const [loading, setLoading] = useState(false);
    const [requestId, setRequestId] = useState(null);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSendOtp = async () => {
        if (!phoneNumber || phoneNumber.length < 10) {
            toast.error("Please enter a valid phone number");
            return;
        }

        setLoading(true);

        // Strip any +91 prefix — backend expects raw 10-digit number
        const sanitizedMobile = phoneNumber.replace(/^\+91/, '').replace(/^\+/, '');

        try {
            const res = await API.sendOtp({
                mobile: sanitizedMobile,
                countryCode: '91',
                role: 'expert',
            });

            if (res.Status === 'success') {
                setRequestId(res.requestId);
                setStep('OTP');
                toast.success("OTP Sent Successfully!");
            } else {
                toast.error(res.message || "Failed to send OTP");
            }
        } catch (error) {
            console.error("Send OTP Error:", error);
            toast.error(error.message || "Failed to send OTP");
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async () => {
        if (!otp || otp.length !== 6) {
            toast.error("Please enter a valid 6-digit OTP");
            return;
        }

        setLoading(true);

        const sanitizedMobile = phoneNumber.replace(/^\+91/, '').replace(/^\+/, '');

        try {
            const res = await API.verifyOtp({
                mobile: sanitizedMobile,
                otp,
                requestId,
                role: 'expert',
                countryCode: '91',
            });

            if (res.Status === 'success' && res.token && res.expertId) {
                // Set auth header for subsequent API calls
                axios.defaults.headers.common['Authorization'] = `Bearer ${res.token}`;

                // Store session and navigate
                login(res.expertId, res.token);
                toast.success("Login Successful!");
                navigate('/dashboard');
            } else {
                toast.error(res.message || "Verification failed");
            }
        } catch (error) {
            console.error("Verify OTP Error:", error);
            toast.error("Invalid OTP or Verification Failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-primary-600 mb-2">Grad Expert</h1>
                    <p className="text-gray-500">Expert Panel Access</p>
                </div>

                {step === 'PHONE' ? (
                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <FiPhone className="text-gray-400" />
                                </div>
                                <input
                                    type="tel"
                                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                                    placeholder="Enter mobile number"
                                    value={phoneNumber}
                                    onChange={(e) => setPhoneNumber(e.target.value)}
                                />
                            </div>
                        </div>
                        <button
                            onClick={handleSendOtp}
                            disabled={loading}
                            className={`w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 ${loading ? 'opacity-75 cursor-not-allowed' : ''}`}
                        >
                            {loading ? 'Sending...' : 'Send OTP'}
                        </button>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Enter OTP</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <FiLock className="text-gray-400" />
                                </div>
                                <input
                                    type="text"
                                    maxLength={6}
                                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm tracking-widest"
                                    placeholder="000000"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value)}
                                />
                            </div>
                        </div>
                        <button
                            onClick={handleVerifyOtp}
                            disabled={loading}
                            className={`w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 ${loading ? 'opacity-75 cursor-not-allowed' : ''}`}
                        >
                            {loading ? 'Verifying...' : 'Verify & Login'}
                        </button>
                        <button
                            onClick={() => { setStep('PHONE'); setOtp(''); setRequestId(null); }}
                            className="w-full text-center text-sm text-primary-600 hover:text-primary-500"
                        >
                            Change Phone Number
                        </button>
                    </div>
                )}
            </div>
            <Toaster position="bottom-center" />
        </div>
    );
};

export default LoginScreen;
