import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { FiArrowLeft, FiEdit2, FiFileText, FiImage, FiVolume2, FiPlay, FiPause, FiSquare, FiPlus, FiX } from 'react-icons/fi';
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
    const day = parameter?.day || location.state?.day || moment().format('DD MMM YYYY');

    const [loading, setLoading] = useState(true);
    const [isApproved, setIsApproved] = useState(false);
    const [parameter1Details, setParameter1Details] = useState(null);
    const [parameter2List, setParameter2List] = useState([]);
    const [isRecommended, setIsRecommended] = useState(false);
    const [showImageModal, setShowImageModal] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);

    // Audio states
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const audioRef = useRef(null);

    const fetchDetails = async () => {
        setLoading(true);
        try {
            // Check approval
            const approveRes = await API.checkUserIsApprove({ userId: patientId, token });
            setIsApproved(approveRes.status === 'approved');

            // Fetch parameter details
            const detailRes = await API.getPatientParameterDetails({
                userId: patientId,
                day: day,
                token
            });

            if (detailRes.status === 'success') {
                const form1 = Array.isArray(detailRes.form1Details)
                    ? (detailRes.form1Details.length > 0 ? detailRes.form1Details[0] : null)
                    : detailRes.form1Details;
                setParameter1Details(form1);
                setParameter2List(detailRes.form2Details || []);
                setIsRecommended(form1?.isEnable || parameter?.isEnable || false);
            }
        } catch (error) {
            toast.error('Failed to fetch parameter details');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token && patientId) {
            fetchDetails();
        }
    }, [patientId, token, day]);

    // Audio handlers
    const toggleAudioPlay = () => {
        if (!audioRef.current) return;
        if (isPlaying) {
            audioRef.current.pause();
            setIsPlaying(false);
        } else {
            audioRef.current.play().then(() => {
                setIsPlaying(true);
            }).catch((err) => {
                console.error('Audio playback error:', err);
                toast.error('Could not play audio');
            });
        }
    };

    const handleStopAudio = () => {
        if (!audioRef.current) return;
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        setIsPlaying(false);
        setCurrentTime(0);
    };

    const handleTimeUpdate = () => {
        if (audioRef.current) {
            setCurrentTime(audioRef.current.currentTime);
        }
    };

    const handleLoadedMetadata = () => {
        if (audioRef.current) {
            setDuration(audioRef.current.duration || 0);
        }
    };

    const handleAudioEnded = () => {
        setIsPlaying(false);
        setCurrentTime(0);
    };

    const formatAudioTime = (timeInSeconds) => {
        if (isNaN(timeInSeconds) || !isFinite(timeInSeconds)) return '0:00';
        const minutes = Math.floor(timeInSeconds / 60);
        const seconds = Math.floor(timeInSeconds % 60);
        return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
    };

    const handleEditParameter1 = () => {
        if (isRecommended) {
            toast.error('Recommendation has already been given. Cannot edit parameters');
            return;
        }
        navigate(`/patient/${patientId}/parameters/onetime`, {
            state: { date: day, patientId, type: 'update' }
        });
    };

    const handleEditParameter2 = (therapyId) => {
        if (isRecommended) {
            toast.error('Recommendation has already been given. Cannot edit parameters');
            return;
        }
        navigate(`/patient/${patientId}/parameters/therapy/${therapyId}`, {
            state: { date: day, patientId, type: 'update', therapyId }
        });
    };

    const handleAddRecommendation = () => {
        navigate(`/patient/${patientId}/recommendations/add`, {
            state: { day: day, patientId, dayId: parameter?._id || parameter1Details?._id }
        });
    };

    const handleViewRecommendations = () => {
        navigate(`/patient/${patientId}/recommendations`, {
            state: { day: day, patientId }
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

    if (!parameter1Details && parameter2List.length === 0) {
        return (
            <div className="min-h-screen bg-gray-100">
                <div className="bg-teal-600 text-white py-8 px-6">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 text-white mb-4 hover:opacity-80 cursor-pointer"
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
        <div className="min-h-screen bg-gray-50 pb-12">
            {/* Header */}
            <div className="bg-teal-600 text-white py-8 px-6 shadow-sm">
                <div className="max-w-3xl mx-auto">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 text-white mb-4 hover:opacity-80 cursor-pointer transition"
                    >
                        <FiArrowLeft size={20} /> Back
                    </button>
                    <h1 className="text-3xl font-bold">Parameters Details</h1>
                    <p className="text-teal-100 mt-1">Date: {day}</p>
                </div>
            </div>

            {/* Content Container */}
            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
                {isRecommended && (
                    <div className="bg-green-100 border border-green-400 text-green-800 px-4 py-3 rounded-lg flex items-center gap-2 shadow-sm">
                        <span>✓</span>
                        <span className="font-medium">Recommendation has been given for this date</span>
                    </div>
                )}

                {/* Primary Parameters Card (Matching Target Mobile/Web Layout) */}
                <div className="bg-white rounded-2xl p-6 sm:p-8 border-2 border-teal-600 shadow-sm relative">
                    {/* Top-Right Edit Button */}
                    {!isRecommended && (
                        <div className="flex justify-end mb-2">
                            <button
                                onClick={handleEditParameter1}
                                className="flex items-center gap-1.5 text-teal-600 hover:text-teal-700 font-bold text-base md:text-lg transition cursor-pointer"
                            >
                                <FiEdit2 size={20} className="text-teal-600" />
                                <span>Edit</span>
                            </button>
                        </div>
                    )}

                    <div className="space-y-6">
                        {/* Comforts / Discomforts */}
                        <div>
                            <h3 className="text-teal-700 font-bold text-lg">Comforts / Discomforts</h3>
                            <p className="text-gray-900 font-bold text-lg mt-1 whitespace-pre-wrap">
                                {parameter1Details?.discomforts?.trim() || '—'}
                            </p>
                        </div>

                        {/* 24hr Feedback / Query */}
                        <div>
                            <h3 className="text-teal-700 font-bold text-lg">24hr Feedback / Query</h3>
                            <p className="text-gray-900 font-bold text-lg mt-1 whitespace-pre-wrap">
                                {parameter1Details?.feedback?.trim() || '—'}
                            </p>
                        </div>

                        {/* Uploaded Report */}
                        <div>
                            <div className="flex flex-wrap items-baseline gap-2">
                                <h3 className="text-teal-700 font-bold text-lg">Uploaded Report</h3>
                                {parameter1Details?.uploadFile ? (
                                    <button
                                        onClick={() => openFile(parameter1Details.uploadFile)}
                                        className="inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-800 font-bold text-base underline cursor-pointer ml-1"
                                    >
                                        <FiFileText size={18} />
                                        {parameter1Details.uploadFileName || 'View Report'}
                                    </button>
                                ) : (
                                    <span className="text-gray-900 font-bold text-base ml-1">No report(s) uploaded</span>
                                )}
                            </div>
                        </div>

                        {/* Uploaded Images */}
                        <div>
                            <h3 className="text-teal-700 font-bold text-lg mb-3">Uploaded Images</h3>
                            {parameter1Details?.imagesList && parameter1Details.imagesList.length > 0 ? (
                                <div className="flex flex-wrap gap-3">
                                    {parameter1Details.imagesList.map((img, i) => (
                                        <button
                                            key={i}
                                            type="button"
                                            onClick={() => {
                                                setSelectedImage(img);
                                                setShowImageModal(true);
                                            }}
                                            className="w-24 h-24 sm:w-28 sm:h-28 rounded-lg border border-gray-300 hover:border-teal-600 overflow-hidden shadow-sm hover:shadow-md transition group focus:outline-none cursor-pointer"
                                        >
                                            <img
                                                src={img}
                                                alt={`Uploaded ${i + 1}`}
                                                className="w-full h-full object-cover group-hover:scale-105 transition duration-200"
                                            />
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-gray-900 font-bold text-base">No image(s) uploaded</p>
                            )}
                        </div>

                        {/* Uploaded Audio */}
                        <div>
                            <h3 className="text-teal-700 font-bold text-lg mb-3">Uploaded Audio</h3>
                            {parameter1Details?.audioFileUrl ? (
                                <div>
                                    <div className="flex items-center gap-3">
                                        {/* Play / Pause button */}
                                        <button
                                            type="button"
                                            onClick={toggleAudioPlay}
                                            className="w-16 h-14 rounded-lg border-2 border-teal-600 flex items-center justify-center text-teal-600 hover:bg-teal-50 active:bg-teal-100 transition shadow-sm cursor-pointer"
                                            title={isPlaying ? 'Pause Audio' : 'Play Audio'}
                                        >
                                            <div className="w-9 h-9 rounded-full border-2 border-teal-600 flex items-center justify-center">
                                                {isPlaying ? (
                                                    <FiPause size={18} className="text-teal-600 fill-teal-600" />
                                                ) : (
                                                    <FiPlay size={18} className="text-teal-600 fill-teal-600 ml-0.5" />
                                                )}
                                            </div>
                                        </button>

                                        {/* Stop button */}
                                        <button
                                            type="button"
                                            onClick={handleStopAudio}
                                            className="w-16 h-14 rounded-lg border-2 border-teal-600 flex items-center justify-center text-teal-600 hover:bg-teal-50 active:bg-teal-100 transition shadow-sm cursor-pointer"
                                            title="Stop Audio"
                                        >
                                            <div className="w-9 h-9 rounded-full border-2 border-teal-600 flex items-center justify-center">
                                                <FiSquare size={14} className="text-teal-600 fill-teal-600" />
                                            </div>
                                        </button>

                                        {/* Audio duration display */}
                                        {duration > 0 && (
                                            <span className="text-sm font-semibold text-gray-600 ml-2">
                                                {formatAudioTime(currentTime)} / {formatAudioTime(duration)}
                                            </span>
                                        )}
                                    </div>
                                    <audio
                                        ref={audioRef}
                                        src={parameter1Details.audioFileUrl}
                                        onTimeUpdate={handleTimeUpdate}
                                        onLoadedMetadata={handleLoadedMetadata}
                                        onEnded={handleAudioEnded}
                                        className="hidden"
                                    />
                                </div>
                            ) : (
                                <p className="text-gray-900 font-bold text-base">No audio uploaded</p>
                            )}
                        </div>

                        {/* View Recommendation Action Button */}
                        <div className="pt-2">
                            <button
                                onClick={handleViewRecommendations}
                                className="w-full py-3.5 px-6 bg-teal-600 hover:bg-teal-700 active:bg-teal-800 text-white font-bold rounded-lg text-center shadow-sm transition text-base md:text-lg cursor-pointer"
                            >
                                View Recommendation
                            </button>
                        </div>
                    </div>
                </div>

                {/* Additional Clinical Measurements (if present) */}
                {(parameter1Details?.urineOutputs || parameter1Details?.goForDialysisToday === 'yes' || parameter1Details?.kFTDone === 'yes') && (
                    <div className="bg-white rounded-2xl p-6 border-2 border-teal-600 shadow-sm">
                        <h2 className="text-xl font-bold text-teal-600 mb-4">Basic Parameters</h2>
                        <div className="space-y-4">
                            {parameter1Details?.urineOutputs && (
                                <div className="border-b pb-4">
                                    <p className="text-gray-600 font-semibold">24 hrs Urine Output</p>
                                    <p className="text-gray-800 font-semibold mt-1">
                                        {parameter1Details.urineOutputs} ml
                                    </p>
                                </div>
                            )}

                            {parameter1Details?.goForDialysisToday && (
                                <div className="border-b pb-4">
                                    <p className="text-gray-600 font-semibold">Going for Dialysis Today?</p>
                                    <p className="text-gray-800 font-semibold mt-1">
                                        {parameter1Details.goForDialysisToday === 'yes' ? '✓ Yes' : '✗ No'}
                                    </p>
                                </div>
                            )}

                            {parameter1Details?.kFTDone && (
                                <div className="border-b pb-4">
                                    <p className="text-gray-600 font-semibold">KFT Done?</p>
                                    <p className="text-gray-800 font-semibold mt-1">
                                        {parameter1Details.kFTDone === 'yes' ? '✓ Yes' : '✗ No'}
                                    </p>
                                </div>
                            )}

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
                        </div>
                    </div>
                )}

                {/* Parameter 2 (Therapy) Details */}
                {parameter2List.length > 0 && (
                    <div className="bg-white rounded-2xl p-6 border-2 border-teal-600 shadow-sm">
                        <h2 className="text-xl font-bold text-teal-600 mb-4">Therapy Parameters</h2>
                        <div className="space-y-4">
                            {parameter2List.map((therapy, index) => (
                                <div key={index} className="border rounded-xl p-4 bg-gray-50">
                                    <div className="flex items-center justify-between mb-3">
                                        <h3 className="font-semibold text-gray-700">
                                            Therapy {index + 1}
                                        </h3>
                                        {!isRecommended && (
                                            <button
                                                onClick={() => handleEditParameter2(therapy._id)}
                                                className="flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm font-semibold hover:bg-blue-200 transition cursor-pointer"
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
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setSelectedImage(img);
                                                                        setShowImageModal(true);
                                                                    }}
                                                                    className="w-20 h-20 rounded border border-gray-300 overflow-hidden hover:border-teal-600 transition cursor-pointer"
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

                {/* Recommendations Shortcut Card */}
                {isApproved && !isRecommended && (
                    <div className="bg-white rounded-2xl p-6 border-2 border-teal-600 shadow-sm flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-bold text-teal-700">Add Recommendation</h2>
                            <p className="text-sm text-gray-500">Provide recommendations for this day</p>
                        </div>
                        <button
                            onClick={handleAddRecommendation}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition flex items-center gap-1.5 cursor-pointer"
                        >
                            <FiPlus size={18} /> Add
                        </button>
                    </div>
                )}

                {/* Navigation Button */}
                <div>
                    <button
                        onClick={() => navigate(-1)}
                        className="w-full px-6 py-3 border border-gray-300 rounded-xl font-semibold text-gray-700 hover:bg-gray-100 transition cursor-pointer bg-white shadow-sm"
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
                        className="relative max-w-3xl w-full flex flex-col items-center"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <img
                            src={selectedImage}
                            alt="Full view"
                            className="max-h-[85vh] w-auto max-w-full rounded-lg shadow-2xl object-contain"
                        />
                        <button
                            onClick={() => setShowImageModal(false)}
                            className="absolute -top-3 -right-3 bg-white text-gray-800 rounded-full p-2 hover:bg-gray-200 shadow-lg cursor-pointer transition"
                            title="Close"
                        >
                            <FiX size={20} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ParameterDetailsScreen;
