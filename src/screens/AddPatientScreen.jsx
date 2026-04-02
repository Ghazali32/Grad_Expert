import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiSearch, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';
import moment from 'moment';

import API from '../api';
import { useAuth } from '../store/AuthContext';
import Loader from '../components/Loader';

const AddPatientScreen = () => {
    const navigate = useNavigate();
    const { token, user } = useAuth();

    const [loading, setLoading] = useState(false);
    const [phoneNumber, setPhoneNumber] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [selectedPatientId, setSelectedPatientId] = useState(null);
    const [isSearching, setIsSearching] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);

    useEffect(() => {
        // Reset on unmount
        return () => {
            setSearchResults([]);
            setPhoneNumber('');
            setSelectedPatientId(null);
        };
    }, []);

    const handlePhoneNumberChange = (e) => {
        const value = e.target.value;
        
        // Only allow digits
        if (!/^\d*$/.test(value)) {
            toast.error('Please enter only digits');
            return;
        }

        // Limit to 10 digits
        if (value.length > 10) {
            toast.error('Phone number cannot exceed 10 digits');
            return;
        }

        setPhoneNumber(value);
        
        // Reset search results when user clears or changes input
        if (value.length < 10) {
            setSearchResults([]);
            setHasSearched(false);
        }
    };

    const handleSearch = async () => {
        if (phoneNumber.length !== 10) {
            toast.error('Please enter a 10-digit phone number');
            return;
        }

        setIsSearching(true);
        setHasSearched(true);
        setSearchResults([]);

        try {
            const res = await API.searchNonConnectedPatient({
                userNameAndMobileNumber: phoneNumber,
                token,
            });

            if (res.status === 'success') {
                setSearchResults(res.patientList || []);
                if (res.patientList.length === 0) {
                    toast.error('No patients found with this phone number');
                }
            } else {
                toast.error(res.message || 'Failed to search patients');
            }
        } catch (error) {
            toast.error('Network error. Please try again.');
            console.error(error);
        } finally {
            setIsSearching(false);
        }
    };

    const handleAddPatient = async (patient) => {
        setSelectedPatientId(patient._id);
        setLoading(true);

        try {
            const res = await API.addPatientToConnected({
                userId: patient._id,
                expertId: user?.expertId,
                token,
            });

            if (res.status === 'success') {
                if (res.message === 'Users already Connected') {
                    toast.error('This patient is already connected to you');
                } else {
                    toast.success('Patient added successfully!');
                    
                    // Navigate back to dashboard after a short delay
                    setTimeout(() => {
                        navigate('/dashboard', { replace: true });
                    }, 1000);
                }
            } else {
                toast.error(res.message || 'Failed to add patient');
            }
        } catch (error) {
            toast.error('An error occurred. Please try again.');
            console.error(error);
        } finally {
            setLoading(false);
            setSelectedPatientId(null);
        }
    };

    const clearSearch = () => {
        setPhoneNumber('');
        setSearchResults([]);
        setHasSearched(false);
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
                <h1 className="text-3xl font-bold">Add Patient</h1>
                <p className="text-teal-100 mt-1">Search and add patients by phone number</p>
            </div>

            {/* Content */}
            <div className="max-w-2xl mx-auto px-6 py-8">
                {/* Search Box */}
                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                    <label className="block text-gray-700 font-semibold mb-3">
                        Enter Patient's Phone Number
                    </label>
                    <div className="flex items-center gap-3">
                        <div className="relative flex-1">
                            <input
                                type="text"
                                value={phoneNumber}
                                onChange={handlePhoneNumberChange}
                                placeholder="Enter 10-digit phone number"
                                className="w-full px-4 py-3 pr-10 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                maxLength={10}
                            />
                            {phoneNumber && (
                                <button
                                    onClick={clearSearch}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    <FiX size={20} />
                                </button>
                            )}
                        </div>
                        <button
                            onClick={handleSearch}
                            disabled={phoneNumber.length !== 10 || isSearching}
                            className="flex items-center gap-2 px-6 py-3 bg-teal-600 text-white rounded-lg font-semibold hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                        >
                            {isSearching ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    Searching...
                                </>
                            ) : (
                                <>
                                    <FiSearch size={20} />
                                    Search
                                </>
                            )}
                        </button>
                    </div>
                    <p className="text-sm text-gray-500 mt-2">
                        Enter the exact 10-digit phone number of the patient
                    </p>
                </div>

                {/* Loading State */}
                {loading && <Loader />}

                {/* Search Results */}
                {hasSearched && !isSearching && searchResults.length > 0 && (
                    <div className="bg-white rounded-lg shadow-md overflow-hidden">
                        <div className="px-6 py-4 bg-gray-50 border-b">
                            <h2 className="font-semibold text-gray-800">
                                Search Results ({searchResults.length})
                            </h2>
                        </div>
                        <div className="divide-y">
                            {searchResults.map((patient) => (
                                <div
                                    key={patient._id}
                                    className={`p-6 hover:bg-gray-50 transition ${
                                        selectedPatientId === patient._id ? 'bg-teal-50' : ''
                                    }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="font-semibold text-gray-800 text-lg">
                                                {patient.name || 'N/A'}
                                            </h3>
                                            <p className="text-gray-600 mt-1">
                                                Phone: {patient.mobile || 'N/A'}
                                            </p>
                                            {patient.gender && (
                                                <p className="text-gray-500 text-sm mt-1">
                                                    Gender: {patient.gender}
                                                </p>
                                            )}
                                        </div>
                                        <button
                                            onClick={() => handleAddPatient(patient)}
                                            disabled={loading && selectedPatientId === patient._id}
                                            className={`px-6 py-2 rounded-lg font-semibold transition ${
                                                selectedPatientId === patient._id
                                                    ? 'bg-gray-400 text-white cursor-not-allowed'
                                                    : 'bg-teal-600 text-white hover:bg-teal-700'
                                            }`}
                                        >
                                            {selectedPatientId === patient._id
                                                ? 'Adding...'
                                                : 'Add Patient'}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* No Results */}
                {hasSearched && !isSearching && searchResults.length === 0 && (
                    <div className="bg-white rounded-lg shadow-md p-12 text-center">
                        <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                            <FiSearch size={32} className="text-gray-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-2">
                            No Patients Found
                        </h3>
                        <p className="text-gray-600">
                            No patients found with phone number: {phoneNumber}
                        </p>
                        <p className="text-sm text-gray-500 mt-2">
                            Please verify the number and try again
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AddPatientScreen;
