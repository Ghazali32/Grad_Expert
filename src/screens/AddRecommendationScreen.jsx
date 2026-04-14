import React, { useState, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { FiArrowLeft, FiUpload, FiX, FiMic, FiSquare } from 'react-icons/fi';
import toast from 'react-hot-toast';
import axios from 'axios';

import { useAuth } from '../store/AuthContext';
import Loader from '../components/Loader';
import Config from '../config';

const AddRecommendationScreen = () => {
    const { patientId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { token, user } = useAuth();

    const day = location.state?.day;
    const dayId = location.state?.dayId;

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    // Form states
    const [prescription, setPrescription] = useState('');
    const [videoLink, setVideoLink] = useState('');
    const [images, setImages] = useState([]);
    const [audioFile, setAudioFile] = useState(null);
    const [audioPreviewUrl, setAudioPreviewUrl] = useState('');

    // Audio recording states
    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const mediaRecorderRef = useRef(null);
    const audioChunksRef = useRef([]);
    const recordingIntervalRef = useRef(null);

    // Start audio recording
    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                const audioFile = new File([audioBlob], `recording-${Date.now()}.webm`, { type: 'audio/webm' });
                
                setAudioFile(audioFile);
                const audioUrl = URL.createObjectURL(audioBlob);
                setAudioPreviewUrl(audioUrl);

                // Stop all tracks
                stream.getTracks().forEach(track => track.stop());
                
                toast.success('Recording saved successfully');
            };

            mediaRecorder.start();
            setIsRecording(true);
            setRecordingTime(0);

            // Start timer
            recordingIntervalRef.current = setInterval(() => {
                setRecordingTime((prev) => prev + 1);
            }, 1000);

        } catch (error) {
            console.error('Error accessing microphone:', error);
            toast.error('Could not access microphone. Please check permissions.');
        }
    };

    // Stop audio recording
    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            
            if (recordingIntervalRef.current) {
                clearInterval(recordingIntervalRef.current);
            }
        }
    };

    // Format recording time
    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handleImageUpload = (e) => {
        const files = Array.from(e.target.files || []);
        files.forEach((file) => {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    if (event.target?.result) {
                        setImages((prev) => [
                            ...prev,
                            {
                                file,
                                preview: event.target.result,
                            },
                        ]);
                    }
                };
                reader.readAsDataURL(file);
            }
        });
    };

    const handleAudioUpload = (e) => {
        const file = e.target.files?.[0];
        if (file && file.type.startsWith('audio/')) {
            setAudioFile(file);
            const reader = new FileReader();
            reader.onload = (event) => {
                if (event.target?.result) {
                    setAudioPreviewUrl(event.target.result);
                }
            };
            reader.readAsDataURL(file);
        } else {
            toast.error('Please select a valid audio file');
        }
    };

    const removeImage = (index) => {
        setImages((prev) => prev.filter((_, i) => i !== index));
    };

    const removeAudio = () => {
        // Stop recording if in progress
        if (isRecording) {
            stopRecording();
        }
        
        // Clean up
        setAudioFile(null);
        setAudioPreviewUrl('');
        setRecordingTime(0);
        
        // Clear any recording intervals
        if (recordingIntervalRef.current) {
            clearInterval(recordingIntervalRef.current);
        }
    };

    const validateForm = () => {
        if (!prescription.trim() && images.length === 0 && !audioFile && !videoLink.trim()) {
            toast.error('Please add at least prescription text, images, audio, or video link');
            return false;
        }
        return true;
    };

    const uploadImageOrAudio = async (file, preview) => {
        try {
            const formData = new FormData();
            formData.append('image', file);

            const res = await axios.post(
                `${Config.url}/api/recomdation/uploadFile`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );

            if (res.data?.status === 'success') {
                return res.data.imageUrl;
            }
            return null;
        } catch (error) {
            console.error('Error uploading file:', error);
            return null;
        }
    };

    const handleSave = async () => {
        if (!validateForm()) {
            return;
        }

        setSaving(true);
        try {
            // Upload all images first and get URLs
            const uploadedImageUrls = [];
            for (const image of images) {
                const imageUrl = await uploadImageOrAudio(image.file, image.preview);
                if (imageUrl) {
                    uploadedImageUrls.push(imageUrl);
                }
            }

            // Upload audio if exists
            let audioUrl = null;
            if (audioFile) {
                audioUrl = await uploadImageOrAudio(audioFile, audioPreviewUrl);
            }

            // Now send the recommendation with the uploaded URLs
            const formData = new FormData();
            formData.append('userId', patientId);
            formData.append('expertId', user?.expertId);
            formData.append('day', day);
            if (dayId) {
                formData.append('dayId', dayId);
            }
            formData.append('text', prescription);
            formData.append('videoLink', videoLink);

            // Add image URLs
            uploadedImageUrls.forEach((url) => {
                formData.append('pics', url);
            });

            // Add audio URL and name
            if (audioUrl) {
                formData.append('audioFileUrl', audioUrl);
                formData.append('audioFileName', audioFile.name);
            }

            const res = await axios.post(
                `${Config.url}/api/recomdation/sendRecomdation`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );

            if (res.status === 200 || res.data.status === 'success') {
                toast.success('Recommendation added successfully');
                navigate(`/patient/${patientId}/recommendations`, {
                    state: { day, patientId }
                });
            } else {
                toast.error(res.data.message || 'Failed to add recommendation');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'An error occurred while saving recommendation');
            console.error(error);
        } finally {
            setSaving(false);
        }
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
                <h1 className="text-3xl font-bold">Add Recommendation</h1>
                <p className="text-teal-100 mt-1">Date: {day}</p>
            </div>

            {/* Content */}
            <div className="max-w-2xl mx-auto px-6 py-8">
                <div className="space-y-6">
                    {/* Medicine Name */}
                    {/* Prescription Text */}
                    <div className="bg-white rounded-lg p-6">
                        <label className="block text-gray-700 font-semibold mb-3">
                            Prescription
                        </label>
                        <textarea
                            value={prescription}
                            onChange={(e) => setPrescription(e.target.value)}
                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none resize-none"
                            placeholder="Enter prescription, clinical notes, and recommendations..."
                            rows={6}
                        />
                    </div>

                    {/* Prescription Images */}
                    <div className="bg-white rounded-lg p-6">
                        <label className="block text-gray-700 font-semibold mb-3">
                            Prescription Images
                        </label>
                        <div className="flex items-center gap-4 mb-4">
                            <input
                                type="file"
                                id="image-upload"
                                multiple
                                accept="image/*"
                                onChange={handleImageUpload}
                                className="hidden"
                            />
                            <label
                                htmlFor="image-upload"
                                className="flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg cursor-pointer hover:bg-blue-200 transition font-semibold"
                            >
                                <FiUpload size={18} />
                                Add Images
                            </label>
                        </div>

                        {images.length > 0 && (
                            <div className="grid grid-cols-3 gap-4">
                                {images.map((img, index) => (
                                    <div key={index} className="relative">
                                        <img
                                            src={img.preview}
                                            alt={`Preview ${index}`}
                                            className="w-full h-24 object-cover rounded-lg border border-gray-300"
                                        />
                                        <button
                                            onClick={() => removeImage(index)}
                                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                                        >
                                            <FiX size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Video Link */}
                    <div className="bg-white rounded-lg p-6">
                        <label className="block text-gray-700 font-semibold mb-3">
                            Video Link
                        </label>
                        <input
                            type="url"
                            value={videoLink}
                            onChange={(e) => setVideoLink(e.target.value)}
                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                            placeholder="https://youtube.com/watch?v=... or any video URL"
                        />
                    </div>

                    {/* Audio Feedback */}
                    <div className="bg-white rounded-lg p-6">
                        <label className="block text-gray-700 font-semibold mb-3">
                            Audio Feedback
                        </label>
                        
                        <div className="flex items-center gap-3 mb-4">
                            {/* Record Audio Button */}
                            {!isRecording ? (
                                <button
                                    onClick={startRecording}
                                    disabled={audioFile !== null}
                                    className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <FiMic size={18} />
                                    Record Audio
                                </button>
                            ) : (
                                <button
                                    onClick={stopRecording}
                                    className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition font-semibold animate-pulse"
                                >
                                    <FiSquare size={18} />
                                    Stop Recording ({formatTime(recordingTime)})
                                </button>
                            )}

                            {/* Upload Audio Button */}
                            <div>
                                <input
                                    type="file"
                                    id="audio-upload"
                                    accept="audio/*"
                                    onChange={handleAudioUpload}
                                    disabled={isRecording}
                                    className="hidden"
                                />
                                <label
                                    htmlFor="audio-upload"
                                    className={`flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg cursor-pointer hover:bg-blue-200 transition font-semibold ${
                                        isRecording ? 'opacity-50 cursor-not-allowed' : ''
                                    }`}
                                >
                                    <FiUpload size={18} />
                                    Upload Audio
                                </label>
                            </div>
                        </div>

                        {isRecording && (
                            <div className="bg-red-50 border border-red-200 p-3 rounded-lg mb-4">
                                <p className="text-red-700 text-sm flex items-center gap-2">
                                    <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                                    Recording in progress... Click "Stop Recording" when done
                                </p>
                            </div>
                        )}

                        {audioPreviewUrl && !isRecording && (
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <div className="flex items-center justify-between mb-3">
                                    <p className="text-gray-700 font-semibold">{audioFile?.name}</p>
                                    <button
                                        onClick={removeAudio}
                                        className="text-red-500 hover:text-red-700"
                                    >
                                        <FiX size={20} />
                                    </button>
                                </div>
                                <audio controls className="w-full h-10">
                                    <source src={audioPreviewUrl} type={audioFile?.type} />
                                    Your browser does not support the audio element.
                                </audio>
                            </div>
                        )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3">
                        <button
                            onClick={() => navigate(-1)}
                            className="flex-1 px-6 py-3 border rounded-lg font-semibold text-gray-700 hover:bg-gray-100 transition"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="flex-1 bg-teal-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                        >
                            {saving ? 'Saving...' : 'Save Recommendation'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AddRecommendationScreen;
