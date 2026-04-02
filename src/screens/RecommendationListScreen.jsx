import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { FiArrowLeft, FiPlay, FiImage, FiFileText } from 'react-icons/fi';
import moment from 'moment';
import toast from 'react-hot-toast';

import API from '../api';
import { useAuth } from '../store/AuthContext';
import Loader from '../components/Loader';
import NoDataCard from '../components/NoDataCard';

const RecommendationListScreen = () => {
    const { patientId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { token } = useAuth();

    const day = location.state?.day;

    const [loading, setLoading] = useState(true);
    const [recommendations, setRecommendations] = useState([]);
    const [showImageModal, setShowImageModal] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);

    const fetchRecommendations = async () => {
        setLoading(true);
        try {
            const res = await API.getRecommendationList({ userId: patientId, day, token });
            if (res.status === 'success') {
                setRecommendations(res.recommendationList || []);
            }
        } catch (error) {
            toast.error('Failed to fetch recommendations');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token && patientId && day) {
            fetchRecommendations();
        }
    }, [patientId, token, day]);

    const handleAddRecommendation = () => {
        navigate(`/patient/${patientId}/recommendations/add`, {
            state: { day, patientId }
        });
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
                <h1 className="text-3xl font-bold">Recommendations</h1>
                <p className="text-teal-100 mt-1">Date: {day}</p>
            </div>

            {/* Content */}
            <div className="max-w-3xl mx-auto px-6 py-8">
                <button
                    onClick={handleAddRecommendation}
                    className="mb-6 w-full bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
                >
                    + Add Recommendation
                </button>

                {recommendations.length === 0 ? (
                    <div className="bg-white rounded-lg p-12 text-center">
                        <NoDataCard Data="No recommendations yet" />
                    </div>
                ) : (
                    <div className="space-y-4">
                        {recommendations.map((rec, index) => (
                            <div key={index} className="bg-white rounded-lg p-6 border-l-4 border-teal-600">
                                {/* Header with date */}
                                <div className="mb-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-lg font-bold text-gray-800">
                                            Recommendation {index + 1}
                                        </h3>
                                        <span className="text-sm text-gray-500">
                                            {rec.createdDate ? moment(rec.createdDate).format('DD MMM YYYY hh:mm A') : '—'}
                                        </span>
                                    </div>
                                </div>

                                {/* Text Recommendation */}
                                {rec.text && (
                                    <div className="mb-4 pb-4 border-b">
                                        <p className="text-gray-600 font-semibold">Recommendation</p>
                                        <p className="text-gray-800 mt-2 whitespace-pre-wrap">{rec.text}</p>
                                    </div>
                                )}

                                {/* Images */}
                                {rec.pics && rec.pics.length > 0 && (
                                    <div className="mb-4 pb-4 border-b">
                                        <p className="text-gray-600 font-semibold mb-3">Images</p>
                                        <div className="flex flex-wrap gap-3">
                                            {rec.pics.map((img, i) => (
                                                <button
                                                    key={i}
                                                    onClick={() => {
                                                        setSelectedImage(img);
                                                        setShowImageModal(true);
                                                    }}
                                                    className="group relative w-24 h-24 rounded-lg overflow-hidden border-2 border-teal-200 hover:border-teal-600 transition"
                                                >
                                                    <img
                                                        src={img}
                                                        alt={`Recommendation ${i}`}
                                                        className="w-full h-full object-cover"
                                                    />
                                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition flex items-center justify-center">
                                                        <FiImage className="text-white opacity-0 group-hover:opacity-100" size={20} />
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Audio */}
                                {rec.audioFileUrl && (
                                    <div className="mb-4 pb-4 border-b">
                                        <p className="text-gray-600 font-semibold mb-3">Audio Feedback</p>
                                        <audio controls className="w-full h-10 rounded-lg">
                                            <source src={rec.audioFileUrl} type="audio/mpeg" />
                                            Your browser does not support the audio element.
                                        </audio>
                                    </div>
                                )}

                                {/* Video Link */}
                                {rec.videoLink && (
                                    <div className="mb-4">
                                        <p className="text-gray-600 font-semibold mb-2">Video Link</p>
                                        <a
                                            href={rec.videoLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition"
                                        >
                                            <FiPlay size={18} />
                                            Watch Video
                                        </a>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                <div className="mt-8">
                    <button
                        onClick={() => navigate(-1)}
                        className="w-full px-6 py-3 border rounded-lg font-semibold text-gray-700 hover:bg-gray-100 transition"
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

export default RecommendationListScreen;
