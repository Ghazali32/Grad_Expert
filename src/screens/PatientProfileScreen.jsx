import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { FiArrowLeft, FiUser, FiMail, FiPhone, FiMapPin, FiCalendar } from 'react-icons/fi';
import moment from 'moment';
import toast from 'react-hot-toast';

import API from '../api';
import { useAuth } from '../store/AuthContext';
import Loader from '../components/Loader';

const PatientProfileScreen = () => {
    const { patientId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { token } = useAuth();

    const [loading, setLoading] = useState(true);
    const [patientDetails, setPatientDetails] = useState(null);

    const fetchPatientDetails = async () => {
        setLoading(true);
        try {
            const res = await API.getUser({ userId: patientId, token });
            if (res.status === 'success') {
                setPatientDetails(res.patientDetails);
            } else {
                toast.error(res.message || 'Failed to fetch patient details');
            }
        } catch (error) {
            toast.error('Network error. Please try again.');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // Try to get patient details from location state first
        if (location.state?.patientDetails) {
            setPatientDetails(location.state.patientDetails);
            setLoading(false);
        } else if (token) {
            fetchPatientDetails();
        }
    }, [patientId, token, location.state]);

    const getProfileImage = () => {
        if (patientDetails?.profilePic) {
            return patientDetails.profilePic;
        }
        // Default based on gender
        if (patientDetails?.gender === 'Male') {
            return 'https://via.placeholder.com/150/0D8892/FFFFFF?text=M';
        }
        return 'https://via.placeholder.com/150/0D8892/FFFFFF?text=F';
    };

    if (loading) {
        return <Loader />;
    }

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
                <h1 className="text-3xl font-bold">Patient Profile</h1>
                <p className="text-teal-100 mt-1">Complete patient information</p>
            </div>

            {/* Content */}
            <div className="max-w-3xl mx-auto px-6 py-8">
                <div className="bg-white rounded-lg shadow-md overflow-hidden">
                    {/* Profile Picture Section */}
                    <div className="bg-gradient-to-b from-teal-500 to-teal-600 py-12">
                        <div className="flex justify-center">
                            <img
                                src={getProfileImage()}
                                alt="Patient"
                                className="w-40 h-40 rounded-full border-4 border-white object-cover"
                            />
                        </div>
                    </div>

                    {/* Patient Details */}
                    <div className="p-6 space-y-4">
                        {/* Name */}
                        <div className="flex items-start border-b pb-4">
                            <FiUser className="text-teal-600 mt-1 mr-3" size={20} />
                            <div className="flex-1">
                                <p className="text-sm text-gray-500">Patient Name</p>
                                <p className="text-gray-800 font-medium">{patientDetails?.name || 'N/A'}</p>
                            </div>
                        </div>

                        {/* Address */}
                        <div className="flex items-start border-b pb-4">
                            <FiMapPin className="text-teal-600 mt-1 mr-3" size={20} />
                            <div className="flex-1">
                                <p className="text-sm text-gray-500">Address</p>
                                <p className="text-gray-800 font-medium">{patientDetails?.streetAddress || 'N/A'}</p>
                            </div>
                        </div>

                        {/* City */}
                        <div className="flex items-start border-b pb-4">
                            <FiMapPin className="text-teal-600 mt-1 mr-3" size={20} />
                            <div className="flex-1">
                                <p className="text-sm text-gray-500">City</p>
                                <p className="text-gray-800 font-medium">{patientDetails?.city || 'N/A'}</p>
                            </div>
                        </div>

                        {/* State */}
                        <div className="flex items-start border-b pb-4">
                            <FiMapPin className="text-teal-600 mt-1 mr-3" size={20} />
                            <div className="flex-1">
                                <p className="text-sm text-gray-500">State</p>
                                <p className="text-gray-800 font-medium">{patientDetails?.state || 'N/A'}</p>
                            </div>
                        </div>

                        {/* Pincode & GST */}
                        <div className="grid grid-cols-2 gap-4 border-b pb-4">
                            <div>
                                <p className="text-sm text-gray-500">Pincode</p>
                                <p className="text-gray-800 font-medium">{patientDetails?.pincode || 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">GST No.</p>
                                <p className="text-gray-800 font-medium">{patientDetails?.gstNumber || 'N/A'}</p>
                            </div>
                        </div>

                        {/* Gender */}
                        <div className="flex items-start border-b pb-4">
                            <FiUser className="text-teal-600 mt-1 mr-3" size={20} />
                            <div className="flex-1">
                                <p className="text-sm text-gray-500">Gender</p>
                                <p className="text-gray-800 font-medium">{patientDetails?.gender || 'N/A'}</p>
                            </div>
                        </div>

                        {/* Email */}
                        <div className="flex items-start border-b pb-4">
                            <FiMail className="text-teal-600 mt-1 mr-3" size={20} />
                            <div className="flex-1">
                                <p className="text-sm text-gray-500">Email</p>
                                <p className="text-gray-800 font-medium">{patientDetails?.email || 'N/A'}</p>
                            </div>
                        </div>

                        {/* Date of Birth */}
                        <div className="flex items-start border-b pb-4">
                            <FiCalendar className="text-teal-600 mt-1 mr-3" size={20} />
                            <div className="flex-1">
                                <p className="text-sm text-gray-500">Date of Birth</p>
                                <p className="text-gray-800 font-medium">
                                    {patientDetails?.birthDate 
                                        ? moment(patientDetails.birthDate).format('MM/DD/YYYY')
                                        : 'N/A'}
                                </p>
                            </div>
                        </div>

                        {/* Mobile Number */}
                        <div className="flex items-start border-b pb-4">
                            <FiPhone className="text-teal-600 mt-1 mr-3" size={20} />
                            <div className="flex-1">
                                <p className="text-sm text-gray-500">Mobile Number</p>
                                <p className="text-gray-800 font-medium">{patientDetails?.mobile || 'N/A'}</p>
                            </div>
                        </div>

                        {/* Profession */}
                        <div className="flex items-start border-b pb-4">
                            <FiUser className="text-teal-600 mt-1 mr-3" size={20} />
                            <div className="flex-1">
                                <p className="text-sm text-gray-500">Profession</p>
                                <p className="text-gray-800 font-medium">{patientDetails?.profession || 'N/A'}</p>
                            </div>
                        </div>

                        {/* Height & Weight */}
                        <div className="grid grid-cols-2 gap-4 border-b pb-4">
                            <div>
                                <p className="text-sm text-gray-500">Height (cm)</p>
                                <p className="text-gray-800 font-medium">{patientDetails?.heightInCm || 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Weight (kg)</p>
                                <p className="text-gray-800 font-medium">{patientDetails?.weightInKg || 'N/A'}</p>
                            </div>
                        </div>

                        {/* Medical Condition */}
                        <div className="flex items-start border-b pb-4">
                            <div className="flex-1">
                                <p className="text-sm text-gray-500">Medical Condition/Disease</p>
                                <p className="text-gray-800 font-medium">
                                    {patientDetails?.medicalConditionOrDiseases || 'N/A'}
                                </p>
                            </div>
                        </div>

                        {/* Medications */}
                        <div className="flex items-start border-b pb-4">
                            <div className="flex-1">
                                <p className="text-sm text-gray-500">Name of Medications</p>
                                <p className="text-gray-800 font-medium">
                                    {patientDetails?.medicationsTakenWithDosage || 'N/A'}
                                </p>
                            </div>
                        </div>

                        {/* Duration of Medications */}
                        <div className="flex items-start border-b pb-4">
                            <div className="flex-1">
                                <p className="text-sm text-gray-500">
                                    For how long have you been taking this medication
                                </p>
                                <p className="text-gray-800 font-medium">
                                    {patientDetails?.durationOfTakenMedicine || 'N/A'}
                                </p>
                            </div>
                        </div>

                        {/* Present Discomfort */}
                        <div className="flex items-start pb-4">
                            <div className="flex-1">
                                <p className="text-sm text-gray-500">Present Discomfort or Symptoms</p>
                                <p className="text-gray-800 font-medium">
                                    {patientDetails?.presentDiscomfortOrSymptoms || 'N/A'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Back Button */}
                    <div className="p-6 bg-gray-50 border-t">
                        <button
                            onClick={() => navigate(-1)}
                            className="w-full px-6 py-3 border rounded-lg font-semibold text-gray-700 hover:bg-gray-100 transition"
                        >
                            Back
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PatientProfileScreen;
