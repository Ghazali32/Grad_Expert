import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { FiArrowLeft, FiEdit2, FiFileText, FiImage, FiVolume2 } from 'react-icons/fi';
import moment from 'moment';
import toast from 'react-hot-toast';

import API from '../api';
import { useAuth } from '../store/AuthContext';
import Loader from '../components/Loader';
import NoDataCard from '../components/NoDataCard';

const ParameterDetailsScreen = () => {
    const { patientId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { token } = useAuth();

    const parameter = location.state?.parameter;

    const [loading, setLoading] = useState(true);
    const [isApproved, setIsApproved] = useState(false);
    const [parameter1Details, setParameter1Details] = useState(null);
    const [parameter2List, setParameter2List] = useState([]);
    const [isRecommended, setIsRecommended] = useState(false);
    const [showImageModal, setShowImageModal] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);

    const fetchDetails = async () => {
        setLoading(true);
        try {
            // Check approval
            const approveRes = await API.checkUserIsApprove({ userId: patientId, token });
            setIsApproved(approveRes.status === 'approved');

            // Fetch parameter details
            const detailRes = await API.getPatientParameterDetails({
                userId: patientId,
                day: parameter?.day || moment().format('DD MMM YYYY'),
                token
            });

            if (detailRes.status === 'success') {
                setParameter1Details(detailRes.form1Details);
                setParameter2List(detailRes.form2Details || []);
                setIsRecommended(detailRes.form1Details?.isEnable || false);
            }
        } catch (error) {
            toast.error('Failed to fetch parameter details');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token && parameter) {
            fetchDetails();
        }
    }, [patientId, token, parameter]);

    const handleEditParameter1 = () => {
        if (isRecommended) {
            toast.error('Recommendation has already been given. Cannot edit parameters');
            return;
        }
        navigate(`/patient/${patientId}/parameters/onetime`, {
            state: { date: parameter?.day, patientId, type: 'update' }
        });
    };

    const handleEditParameter2 = (therapyId) => {
        if (isRecommended) {
            toast.error('Recommendation has already been given. Cannot edit parameters');
            return;
        }
        navigate(`/patient/${patientId}/parameters/therapy/${therapyId}`, {
            state: { date: parameter?.day, patientId, type: 'update', therapyId }
        });
    };

    const handleAddRecommendation = () => {
        navigate(`/patient/${patientId}/recommendations/add`, {
            state: { day: parameter?.day, patientId, dayId: parameter?._id }
        });
    };

    const handleViewRecommendations = () => {
        navigate(`/patient/${patientId}/recommendations`, {
            state: { day: parameter?.day, patientId }
        });
    };

    const openFile = (url) => {
        if (url) {
            window.open(url, '_blank');
        }
    };

    if (loading) {
        return <Loader />;
    }

    if (!parameter1Details) {
        return (
            <div className="min-h-screen bg-gray-100">
                <div className="bg-teal-600 text-white py-8 px-6">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 text-white mb-4 hover:opacity-80"
                    >
                        <FiArrowLeft size={20} /> Back
                    </button>
                    <h1 className="text-3xl font-bold">Parameter Details</h1>
                </div>
                <div className="max-w-3xl mx-auto px-6 py-8">
                    <NoDataCard Data="No parameter details found" />
                </div>
            </div>
        );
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
                <h1 className="text-3xl font-bold">Parameter Details</h1>
                <p className="text-teal-100 mt-1">Date: {parameter?.day}</p>
            </div>

            {/* Content */}
            <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
                {isRecommended && (
                    <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
                        ✓ Recommendation has been given for this date
                    </div>
                )}

                {/* Parameter 1 Details */}
                <div className="bg-white rounded-lg p-6 border-2 border-teal-600">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-bold text-teal-600">Basic Parameters</h2>
                        {!isRecommended && (
                            <button
                                onClick={handleEditParameter1}
                                className="flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm font-semibold hover:bg-blue-200 transition"
                            >
                                <FiEdit2 size={16} /> Edit
                            </button>
                        )}
                    </div>

                    <div className="space-y-4">
                        {/* Urine Output */}
                        <div className="border-b pb-4">
                            <p className="text-gray-600 font-semibold">24 hrs Urine Output</p>
                            <p className="text-gray-800 mt-1">
                                {parameter1Details?.urineOutputs || '—'} ml
                            </p>
                        </div>

                        {/* Dialysis */}
                        <div className="border-b pb-4">
                            <p className="text-gray-600 font-semibold">Going for Dialysis Today?</p>
                            <p className="text-gray-800 mt-1">
                                {parameter1Details?.goForDialysisToday === 'yes' ? '✓ Yes' : '✗ No'}
                            </p>
                        </div>

                        {/* KFT */}
                        <div className="border-b pb-4">
                            <p className="text-gray-600 font-semibold">KFT Done?</p>
                            <p className="text-gray-800 mt-1">
                                {parameter1Details?.kFTDone === 'yes' ? '✓ Yes' : '✗ No'}
                            </p>
                        </div>

                        {/* KFT Values */}
                        {parameter1Details?.kFTDone === 'yes' && parameter1Details?.kFTValue && (
                            <div className="bg-teal-50 p-4 rounded-lg">
                                <p className="font-semibold text-gray-700 mb-3">KFT Values</p>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <span className="text-gray-600">Creatinine: </span>
                                        <span className="font-semibold">{parameter1Details.kFTValue.creatinine || '—'}</span>
                                    </div>
                                    <div>
                                        <span className="text-gray-600">Sodium: </span>
                                        <span className="font-semibold">{parameter1Details.kFTValue.sodium || '—'}</span>
                                    </div>
                                    <div>
                                        <span className="text-gray-600">Potassium: </span>
                                        <span className="font-semibold">{parameter1Details.kFTValue.potassium || '—'}</span>
                                    </div>
                                    <div>
                                        <span className="text-gray-600">Urea: </span>
                                        <span className="font-semibold">{parameter1Details.kFTValue.urea || '—'}</span>
                                    </div>
                                    <div>
                                        <span className="text-gray-600">Hemoglobin: </span>
                                        <span className="font-semibold">{parameter1Details.kFTValue.hemoglobin || '—'}</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Uploaded Report */}
                        {parameter1Details?.uploadFile && (
                            <div className="border-t pt-4">
                                <p className="text-gray-600 font-semibold mb-2">Uploaded Report</p>
                                <button
                                    onClick={() => openFile(parameter1Details.uploadFile)}
                                    className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200 transition"
                                >
                                    <FiFileText size={18} />
                                    View Report
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Parameter 2 (Therapy) Details */}
                {parameter2List.length > 0 && (
                    <div className="bg-white rounded-lg p-6 border-2 border-teal-600">
                        <h2 className="text-xl font-bold text-teal-600 mb-4">Therapy Parameters</h2>
                        <div className="space-y-4">
                            {parameter2List.map((therapy, index) => (
                                <div key={index} className="border rounded-lg p-4 bg-gray-50">
                                    <div className="flex items-center justify-between mb-3">
                                        <h3 className="font-semibold text-gray-700">
                                            Therapy {index + 1}
                                        </h3>
                                        {!isRecommended && (
                                            <button
                                                onClick={() => handleEditParameter2(therapy._id)}
                                                className="flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm font-semibold hover:bg-blue-200 transition"
                                            >
                                                <FiEdit2 size={16} /> Edit
                                            </button>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                        <div>
                                            <span className="text-gray-600">Type:</span>
                                            <p className="font-semibold">{therapy?.gradTherapy || '—'}</p>
                                        </div>
                                        <div>
                                            <span className="text-gray-600">Weight Before:</span>
                                            <p className="font-semibold">{therapy?.weight_BeforeTherapy || '—'} Kg</p>
                                        </div>
                                        <div>
                                            <span className="text-gray-600">Weight After:</span>
                                            <p className="font-semibold">{therapy?.weight_AfterTherapy || '—'} Kg</p>
                                        </div>
                                        <div>
                                            <span className="text-gray-600">BP Before:</span>
                                            <p className="font-semibold">
                                                {therapy?.bloodPressureUpperValue_BeforeTherapy || '—'}/
                                                {therapy?.bloodPressureLowerValue_BeforeTherapy || '—'}
                                            </p>
                                        </div>
                                        <div>
                                            <span className="text-gray-600">BP After:</span>
                                            <p className="font-semibold">
                                                {therapy?.bloodPressureUpperValue_AfterTherapy || '—'}/
                                                {therapy?.bloodPressureLowerValue_AfterTherapy || '—'}
                                            </p>
                                        </div>
                                        <div>
                                            <span className="text-gray-600">Duration:</span>
                                            <p className="font-semibold">
                                                {Math.floor((therapy?.therapyDuration || 0) / 60)}h{' '}
                                                {(therapy?.therapyDuration || 0) % 60}m
                                            </p>
                                        </div>
                                        <div>
                                            <span className="text-gray-600">Energy Level:</span>
                                            <p className="font-semibold">{therapy?.energyLevels || '—'}/10</p>
                                        </div>
                                        <div>
                                            <span className="text-gray-600">Body Pain:</span>
                                            <p className="font-semibold">{therapy?.bodyPain || '—'}</p>
                                        </div>
                                    </div>

                                    {(therapy?.imagesList?.length > 0 ||
                                        therapy?.audioFileUrl ||
                                        therapy?.feedback) && (
                                            <div className="mt-4 pt-4 border-t border-gray-300">
                                                {therapy?.imagesList?.length > 0 && (
                                                    <div className="mb-3">
                                                        <p className="text-sm text-gray-600 mb-2">Images</p>
                                                        <div className="flex gap-2 flex-wrap">
                                                            {therapy.imagesList.map((img, i) => (
                                                                <button
                                                                    key={i}
                                                                    onClick={() => {
                                                                        setSelectedImage(img);
                                                                        setShowImageModal(true);
                                                                    }}
                                                                    className="w-20 h-20 rounded border border-gray-300 overflow-hidden hover:border-teal-600 transition"
                                                                >
                                                                    <img
                                                                        src={img}
                                                                        alt={`Therapy ${i}`}
                                                                        className="w-full h-full object-cover"
                                                                    />
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {therapy?.audioFileUrl && (
                                                    <div className="mb-3">
                                                        <p className="text-sm text-gray-600 mb-2">Audio Feedback</p>
                                                        <audio controls className="w-full">
                                                            <source src={therapy.audioFileUrl} type="audio/mpeg" />
                                                            Your browser does not support the audio element.
                                                        </audio>
                                                    </div>
                                                )}

                                                {therapy?.feedback && (
                                                    <div>
                                                        <p className="text-sm text-gray-600 mb-1">Feedback</p>
                                                        <p className="text-gray-800 text-sm">{therapy.feedback}</p>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Recommendations Section */}
                <div className="bg-white rounded-lg p-6 border-2 border-teal-600">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-bold text-teal-600">Recommendations</h2>
                        <div className="flex gap-2">
                            <button
                                onClick={handleViewRecommendations}
                                className="px-4 py-2 bg-teal-100 text-teal-700 rounded font-semibold hover:bg-teal-200 transition"
                            >
                                View All
                            </button>
                            {isApproved && !isRecommended && (
                                <button
                                    onClick={handleAddRecommendation}
                                    className="px-4 py-2 bg-blue-600 text-white rounded font-semibold hover:bg-blue-700 transition"
                                >
                                    + Add Recommendation
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Navigation Buttons */}
                <div className="flex gap-3">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex-1 px-6 py-3 border rounded-lg font-semibold text-gray-700 hover:bg-gray-100 transition"
                    >
                        Back
                    </button>
                </div>
            </div>

            {/* Image Modal */}
            {showImageModal && selectedImage && (
                <div
                    className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
                    onClick={() => setShowImageModal(false)}
                >
                    <div
                        className="relative max-w-2xl w-full"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <img
                            src={selectedImage}
                            alt="Full view"
                            className="w-full h-auto rounded-lg"
                        />
                        <button
                            onClick={() => setShowImageModal(false)}
                            className="absolute top-2 right-2 bg-white rounded-full p-2 hover:bg-gray-200"
                        >
                            ✕
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ParameterDetailsScreen;
