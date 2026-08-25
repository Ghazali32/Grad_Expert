import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiPlus } from 'react-icons/fi';
import moment from 'moment';
import toast from 'react-hot-toast';

import API from '../api';
import { useAuth } from '../store/AuthContext';
import Loader from '../components/Loader';
import NoDataCard from '../components/NoDataCard';
import ParameterCard from '../components/ParameterCard';

const ParameterListScreen = () => {
    const { patientId } = useParams();
    const navigate = useNavigate();
    const { token } = useAuth();

    const [loading, setLoading] = useState(true);
    const [parameterList, setParameterList] = useState([]);
    const [patientDetails, setPatientDetails] = useState(null);
    const [isApproved, setIsApproved] = useState(false);
    const [form1Details, setForm1Details] = useState(null);
    const [form2Details, setForm2Details] = useState([]);

    const fetchPatientData = async () => {
        setLoading(true);
        try {
            // Fetch parameter list
            const paramRes = await API.getParameterList({ userId: patientId, token });
            if (paramRes.status === 'success') {
                setParameterList(paramRes.parameterList || []);
            }

            // Fetch patient details
            const userRes = await API.getUser({ userId: patientId, token });
            if (userRes.status === 'success') {
                setPatientDetails(userRes.patientDetails);
            }

            // Check if user is approved
            const approveRes = await API.checkUserIsApprove({ userId: patientId, token });
            setIsApproved(approveRes.status === 'approved');

            // Fetch parameter details for today
            const today = moment().format('DD MMM YYYY');
            const detailRes = await API.getPatientParameterDetails({ userId: patientId, day: today, token });
            if (detailRes.status === 'success') {
                const form1 = Array.isArray(detailRes.form1Details)
                    ? (detailRes.form1Details.length > 0 ? detailRes.form1Details[0] : null)
                    : detailRes.form1Details;
                setForm1Details(form1);
                setForm2Details(detailRes.form2Details || []);
            }
        } catch (error) {
            toast.error('Failed to fetch patient data');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            fetchPatientData();
        }
    }, [patientId, token]);

    const handleAddParameter = async () => {
        const today = moment().format('DD MMM YYYY');

        if (!isApproved) {
            toast.error('This patient is not approved. Cannot add or edit parameters');
            return;
        }

        // Check if recommendation already given for today
        if (
            parameterList.length > 0 &&
            parameterList[0].day === today &&
            parameterList[0].isEnable
        ) {
            toast.error('Recommendation has already been given. Cannot add or edit parameters');
            return;
        }

        navigate(`/patient/${patientId}/parameters/add`, { state: { date: today, patientId } });
    };

    const handleViewProfile = () => {
        navigate(`/patient/${patientId}/profile`, { state: { patientDetails } });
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
                <h1 className="text-3xl font-bold">Patient Details</h1>
                <p className="text-teal-100 mt-1">Patient ID: {patientId}</p>
            </div>

            {/* Content */}
            <div className="max-w-2xl mx-auto px-6 py-8">
                {/* Action Buttons */}
                <div className="mb-6 flex gap-3">
                    <button
                        onClick={handleViewProfile}
                        className="flex-1 bg-teal-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-teal-700 transition"
                    >
                        View Profile
                    </button>
                    {isApproved && (
                        <button
                            onClick={handleAddParameter}
                            className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
                        >
                            <FiPlus size={20} /> Add Parameter
                        </button>
                    )}
                </div>

                {/* Parameters List */}
                <div className="space-y-3">
                    {parameterList.length === 0 ? (
                        <div className="bg-white rounded-lg p-12 text-center">
                            <NoDataCard Data="No Parameters Found" />
                        </div>
                    ) : (
                        parameterList.map((parameter, index) => (
                            <ParameterCard
                                key={index}
                                parameter={parameter}
                                patientId={patientId}
                            />
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default ParameterListScreen;
