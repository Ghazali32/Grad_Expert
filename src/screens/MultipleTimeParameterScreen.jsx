import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import toast from 'react-hot-toast';

import API from '../api';
import { useAuth } from '../store/AuthContext';
import Loader from '../components/Loader';

const GRAD_THERAPY_OPTIONS = [
    'No Therapy Advised',
    'Head Down Tilt',
    'Hot Water Immersion',
    'Leg Elevation',
    'Lower Leg Water Immersion',
];

const THERAPY_CHANGE_OPTIONS = ['Same', 'Increased', 'Decreased'];

const MultipleTimeParameterScreen = () => {
    const { patientId, therapyId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { token } = useAuth();

    const date = location.state?.date;
    const type = location.state?.type || 'create'; // 'create' or 'update'

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [isApproved, setIsApproved] = useState(false);

    // Form states
    const [gradTherapy, setGradTherapy] = useState('');
    const [weightBefore, setWeightBefore] = useState('');
    const [weightAfter, setWeightAfter] = useState('');
    const [bpUpperBefore, setBpUpperBefore] = useState('');
    const [bpLowerBefore, setBpLowerBefore] = useState('');
    const [bpUpperAfter, setBpUpperAfter] = useState('');
    const [bpLowerAfter, setBpLowerAfter] = useState('');
    const [therapyHours, setTherapyHours] = useState('');
    const [therapyMinutes, setTherapyMinutes] = useState('');
    const [swellingBefore, setSwellingBefore] = useState('yes');
    const [swellingAfter, setSwellingAfter] = useState('');
    const [discomfortsBefore, setDiscomfortsBefore] = useState('');
    const [discomfortsAfter, setDiscomfortsAfter] = useState('');
    const [feedbackBeforeTherapy, setFeedbackBeforeTherapy] = useState('');
    const [fasting, setFasting] = useState('');
    const [ppLunch, setPpLunch] = useState('');
    const [ppDinner, setPpDinner] = useState('');
    const [insulinData, setInsulinData] = useState('');
    const [constipation, setConstipation] = useState('no');
    const [energyLevels, setEnergyLevels] = useState('0');
    const [bodyPain, setBodyPain] = useState('');
    const [bodyPainIntensity, setBodyPainIntensity] = useState('0');
    const [swelling, setSwelling] = useState('');
    const [feedback, setFeedback] = useState('');
    const [parameter2Id, setParameter2Id] = useState('');

    const fetchTherapyData = async () => {
        if (type === 'update' && therapyId) {
            setLoading(true);
            try {
                const res = await API.getParameter2ById({ parameterId: therapyId, token });
                if (res.status === 'success') {
                    const details = res.parameter2Details;
                    setGradTherapy(details?.gradTherapy || '');
                    setWeightBefore(details?.weight_BeforeTherapy || '');
                    setWeightAfter(details?.weight_AfterTherapy || '');
                    setBpUpperBefore(details?.bloodPressureUpperValue_BeforeTherapy || '');
                    setBpLowerBefore(details?.bloodPressureLowerValue_BeforeTherapy || '');
                    setBpUpperAfter(details?.bloodPressureUpperValue_AfterTherapy || '');
                    setBpLowerAfter(details?.bloodPressureLowerValue_AfterTherapy || '');

                    const hours = Math.floor((details?.therapyDuration || 0) / 60);
                    const minutes = (details?.therapyDuration || 0) % 60;
                    setTherapyHours(hours || '');
                    setTherapyMinutes(minutes || '');

                    setSwellingBefore(details?.swelling_BeforeTherapy || 'yes');
                    setSwellingAfter(details?.swelling_AfterTherapy || '');
                    setDiscomfortsBefore(details?.discomforts_BeforeTherapy || '');
                    setDiscomfortsAfter(details?.discomforts_AfterTherapy || '');
                    setFeedbackBeforeTherapy(details?.feedback_BeforeTherapy || '');
                    setFasting(details?.fasting || '');
                    setPpLunch(details?.pplunch || '');
                    setPpDinner(details?.ppdinner || '');
                    setInsulinData(details?.insulinData || '');
                    setConstipation(details?.constipation || 'no');
                    setEnergyLevels(details?.energyLevels?.toString() || '0');
                    setBodyPain(details?.bodyPain || '');
                    setBodyPainIntensity(details?.bodyPainIntensity?.toString() || '0');
                    setSwelling(details?.swelling || '');
                    setFeedback(details?.feedback || '');
                    setParameter2Id(details?._id || '');
                }
            } catch (error) {
                toast.error('Failed to fetch therapy data');
                console.error(error);
            } finally {
                setLoading(false);
            }
        }
    };

    useEffect(() => {
        // Check approval status
        const checkApproval = async () => {
            try {
                const res = await API.checkUserIsApprove({ userId: patientId, token });
                setIsApproved(res.status === 'approved');
            } catch (error) {
                console.error('Failed to check approval status:', error);
            }
        };

        if (token) {
            checkApproval();
            fetchTherapyData();
        }
    }, [patientId, token, therapyId]);

    const validateForm = () => {
        const numberFormat = /^[0-9]*\.?[0-9]+$/;
        const weightFormat = /^[1-9]\d{0,2}(?:\.\d{0,2})?$/;
        const bpFormat = /^[0-9]\d{0,2}$/;

        if (!weightBefore.toString().trim()) {
            toast.error('Weight Before Therapy is required');
            return false;
        }

        if (!weightBefore.toString().trim().match(weightFormat)) {
            toast.error('Weight Before Therapy must be a valid number (up to 3 digits with 2 decimal places)');
            return false;
        }

        if (weightAfter && !weightAfter.toString().trim().match(weightFormat)) {
            toast.error('Weight After Therapy must be a valid number');
            return false;
        }

        if (bpUpperBefore && !bpUpperBefore.toString().trim().match(bpFormat)) {
            toast.error('Blood Pressure Upper Before must be up to 3 digits');
            return false;
        }

        if (bpLowerBefore && !bpLowerBefore.toString().trim().match(bpFormat)) {
            toast.error('Blood Pressure Lower Before must be up to 3 digits');
            return false;
        }

        if (bpUpperAfter && !bpUpperAfter.toString().trim().match(bpFormat)) {
            toast.error('Blood Pressure Upper After must be up to 3 digits');
            return false;
        }

        if (bpLowerAfter && !bpLowerAfter.toString().trim().match(bpFormat)) {
            toast.error('Blood Pressure Lower After must be up to 3 digits');
            return false;
        }

        if (!energyLevels.toString().trim()) {
            toast.error('Energy Levels are required');
            return false;
        }

        if (parseInt(energyLevels) > 10) {
            toast.error('Energy Level value must be less than 10');
            return false;
        }

        if (!bodyPain.toString().trim()) {
            toast.error('Body Part name is required');
            return false;
        }

        if (!bodyPainIntensity.toString().trim()) {
            toast.error('Intensity of Pain is required');
            return false;
        }

        if (parseInt(bodyPainIntensity) > 10) {
            toast.error('Intensity of Pain value must be less than 10');
            return false;
        }

        if (!swellingBefore) {
            toast.error('Swelling Before Therapy is required');
            return false;
        }

        if (!swellingAfter.toString().trim()) {
            toast.error('Swelling After Therapy is required');
            return false;
        }

        if (!therapyHours.toString().trim() && !therapyMinutes.toString().trim()) {
            toast.error('Please enter therapy duration (hours or minutes)');
            return false;
        }

        return true;
    };

    const handleSave = async () => {
        if (!isApproved) {
            toast.error('This patient is not approved');
            return;
        }

        if (!validateForm()) {
            return;
        }

        setSaving(true);
        try {
            const therapyDuration = (parseInt(therapyHours || 0) * 60) + parseInt(therapyMinutes || 0);

            const submitData = {
                gradTherapy,
                weight_BeforeTherapy: weightBefore,
                weight_AfterTherapy: weightAfter,
                bloodPressureUpperValue_BeforeTherapy: bpUpperBefore,
                bloodPressureLowerValue_BeforeTherapy: bpLowerBefore,
                bloodPressureUpperValue_AfterTherapy: bpUpperAfter,
                bloodPressureLowerValue_AfterTherapy: bpLowerAfter,
                therapyDuration,
                swelling_BeforeTherapy: swellingBefore,
                swelling_AfterTherapy: swellingAfter,
                discomforts_BeforeTherapy: discomfortsBefore,
                discomforts_AfterTherapy: discomfortsAfter,
                feedback_BeforeTherapy: feedbackBeforeTherapy,
                fasting,
                pplunch: ppLunch,
                ppdinner: ppDinner,
                insulinData,
                constipation,
                energyLevels: parseInt(energyLevels),
                bodyPain,
                bodyPainIntensity: parseInt(bodyPainIntensity),
                swelling,
                feedback,
                day: date,
                userId: patientId,
            };

            if (type === 'update' && parameter2Id) {
                submitData.parameter2Id = parameter2Id;
                const res = await API.updateParameter2(submitData, token);
                if (res.status === 'success') {
                    toast.success('Therapy parameter updated successfully');
                    navigate(`/patient/${patientId}/parameters`);
                } else {
                    toast.error(res.message || 'Failed to update therapy parameter');
                }
            } else {
                const res = await API.addParameter2(submitData, token);
                if (res.status === 'success') {
                    toast.success('Therapy parameter added successfully');
                    navigate(`/patient/${patientId}/parameters/onetime`, {
                        state: { date, patientId }
                    });
                } else {
                    toast.error(res.message || 'Failed to add therapy parameter');
                }
            }
        } catch (error) {
            toast.error('An error occurred while saving therapy parameter');
            console.error(error);
        } finally {
            setSaving(false);
        }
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
                <h1 className="text-3xl font-bold">Therapy Parameters</h1>
                <p className="text-teal-100 mt-1">{type === 'update' ? 'Edit' : 'Add'} Therapy</p>
            </div>

            {/* Content */}
            <div className="max-w-3xl mx-auto px-6 py-8">
                {!isApproved && (
                    <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                        This patient is not approved. Cannot add or edit parameters.
                    </div>
                )}

                <div className="space-y-6">
                    {/* Grad Therapy */}
                    <div className="bg-white rounded-lg p-6">
                        <label className="block text-gray-700 font-semibold mb-3">
                            Grad Therapy Type
                        </label>
                        <select
                            value={gradTherapy}
                            onChange={(e) => setGradTherapy(e.target.value)}
                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                        >
                            <option value="">Select therapy type</option>
                            {GRAD_THERAPY_OPTIONS.map((option) => (
                                <option key={option} value={option}>
                                    {option}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Weight */}
                    <div className="bg-white rounded-lg p-6 space-y-4">
                        <h3 className="font-semibold text-gray-700">Weight (Kg)</h3>
                        <div>
                            <label className="block text-gray-600 mb-2">Before Therapy *</label>
                            <input
                                type="number"
                                value={weightBefore}
                                onChange={(e) => setWeightBefore(e.target.value)}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                placeholder="Enter weight"
                                step="0.01"
                            />
                        </div>
                        <div>
                            <label className="block text-gray-600 mb-2">After Therapy</label>
                            <input
                                type="number"
                                value={weightAfter}
                                onChange={(e) => setWeightAfter(e.target.value)}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                placeholder="Enter weight"
                                step="0.01"
                            />
                        </div>
                    </div>

                    {/* Blood Pressure */}
                    <div className="bg-white rounded-lg p-6 space-y-4">
                        <h3 className="font-semibold text-gray-700">Blood Pressure (mmHg)</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-gray-600 mb-2">Upper Before</label>
                                <input
                                    type="number"
                                    value={bpUpperBefore}
                                    onChange={(e) => setBpUpperBefore(e.target.value)}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                    placeholder="Systolic"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-600 mb-2">Lower Before</label>
                                <input
                                    type="number"
                                    value={bpLowerBefore}
                                    onChange={(e) => setBpLowerBefore(e.target.value)}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                    placeholder="Diastolic"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-600 mb-2">Upper After</label>
                                <input
                                    type="number"
                                    value={bpUpperAfter}
                                    onChange={(e) => setBpUpperAfter(e.target.value)}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                    placeholder="Systolic"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-600 mb-2">Lower After</label>
                                <input
                                    type="number"
                                    value={bpLowerAfter}
                                    onChange={(e) => setBpLowerAfter(e.target.value)}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                    placeholder="Diastolic"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Therapy Duration */}
                    <div className="bg-white rounded-lg p-6">
                        <h3 className="font-semibold text-gray-700 mb-4">Therapy Duration *</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-gray-600 mb-2">Hours</label>
                                <input
                                    type="number"
                                    value={therapyHours}
                                    onChange={(e) => setTherapyHours(e.target.value)}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                    placeholder="0"
                                    min="0"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-600 mb-2">Minutes</label>
                                <input
                                    type="number"
                                    value={therapyMinutes}
                                    onChange={(e) => setTherapyMinutes(e.target.value)}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                    placeholder="0"
                                    min="0"
                                    max="59"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Swelling */}
                    <div className="bg-white rounded-lg p-6 space-y-4">
                        <h3 className="font-semibold text-gray-700">Swelling</h3>
                        <div>
                            <label className="block text-gray-600 mb-3">Before Therapy *</label>
                            <div className="flex gap-4">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="swelling-before"
                                        value="yes"
                                        checked={swellingBefore === 'yes'}
                                        onChange={(e) => setSwellingBefore(e.target.value)}
                                        className="w-4 h-4"
                                    />
                                    <span>Yes</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="swelling-before"
                                        value="no"
                                        checked={swellingBefore === 'no'}
                                        onChange={(e) => setSwellingBefore(e.target.value)}
                                        className="w-4 h-4"
                                    />
                                    <span>No</span>
                                </label>
                            </div>
                        </div>
                        <div>
                            <label className="block text-gray-600 mb-2">After Therapy *</label>
                            <input
                                type="text"
                                value={swellingAfter}
                                onChange={(e) => setSwellingAfter(e.target.value)}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                placeholder="Describe swelling after therapy"
                            />
                        </div>
                    </div>

                    {/* Discomforts */}
                    <div className="bg-white rounded-lg p-6 space-y-4">
                        <h3 className="font-semibold text-gray-700">Discomforts</h3>
                        <div>
                            <label className="block text-gray-600 mb-2">Before Therapy</label>
                            <input
                                type="text"
                                value={discomfortsBefore}
                                onChange={(e) => setDiscomfortsBefore(e.target.value)}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                placeholder="Describe discomforts before therapy"
                            />
                        </div>
                        <div>
                            <label className="block text-gray-600 mb-2">After Therapy</label>
                            <input
                                type="text"
                                value={discomfortsAfter}
                                onChange={(e) => setDiscomfortsAfter(e.target.value)}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                placeholder="Describe discomforts after therapy"
                            />
                        </div>
                    </div>

                    {/* Energy Levels and Body Pain */}
                    <div className="bg-white rounded-lg p-6 space-y-4">
                        <div>
                            <label className="block text-gray-600 mb-2">Energy Levels (0-10) *</label>
                            <input
                                type="number"
                                value={energyLevels}
                                onChange={(e) => setEnergyLevels(e.target.value)}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                min="0"
                                max="10"
                            />
                        </div>
                        <div>
                            <label className="block text-gray-600 mb-2">Body Pain (Location) *</label>
                            <input
                                type="text"
                                value={bodyPain}
                                onChange={(e) => setBodyPain(e.target.value)}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                placeholder="e.g., Lower back, Shoulders"
                            />
                        </div>
                        <div>
                            <label className="block text-gray-600 mb-2">Pain Intensity (0-10) *</label>
                            <input
                                type="number"
                                value={bodyPainIntensity}
                                onChange={(e) => setBodyPainIntensity(e.target.value)}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                min="0"
                                max="10"
                            />
                        </div>
                    </div>

                    {/* Additional Fields */}
                    <div className="bg-white rounded-lg p-6 space-y-4">
                        <h3 className="font-semibold text-gray-700">Additional Information</h3>
                        <div>
                            <label className="block text-gray-600 mb-2">Constipation</label>
                            <select
                                value={constipation}
                                onChange={(e) => setConstipation(e.target.value)}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                            >
                                <option value="no">No</option>
                                <option value="mild">Mild</option>
                                <option value="severe">Severe</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-gray-600 mb-2">Feedback Before Therapy</label>
                            <textarea
                                value={feedbackBeforeTherapy}
                                onChange={(e) => setFeedbackBeforeTherapy(e.target.value)}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                placeholder="Feedback before therapy"
                                rows="2"
                            />
                        </div>
                        <div>
                            <label className="block text-gray-600 mb-2">General Feedback</label>
                            <textarea
                                value={feedback}
                                onChange={(e) => setFeedback(e.target.value)}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                placeholder="General feedback"
                                rows="2"
                            />
                        </div>
                        <div>
                            <label className="block text-gray-600 mb-2">Blood Sugar - Fasting</label>
                            <input
                                type="text"
                                value={fasting}
                                onChange={(e) => setFasting(e.target.value)}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                placeholder="mg/dL"
                            />
                        </div>
                        <div>
                            <label className="block text-gray-600 mb-2">Post Lunch Blood Sugar</label>
                            <input
                                type="text"
                                value={ppLunch}
                                onChange={(e) => setPpLunch(e.target.value)}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                placeholder="mg/dL"
                            />
                        </div>
                        <div>
                            <label className="block text-gray-600 mb-2">Post Dinner Blood Sugar</label>
                            <input
                                type="text"
                                value={ppDinner}
                                onChange={(e) => setPpDinner(e.target.value)}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                placeholder="mg/dL"
                            />
                        </div>
                        <div>
                            <label className="block text-gray-600 mb-2">Insulin Data</label>
                            <input
                                type="text"
                                value={insulinData}
                                onChange={(e) => setInsulinData(e.target.value)}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                placeholder="Insulin information"
                            />
                        </div>
                        <div>
                            <label className="block text-gray-600 mb-2">Swelling Details</label>
                            <input
                                type="text"
                                value={swelling}
                                onChange={(e) => setSwelling(e.target.value)}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                placeholder="Additional swelling information"
                            />
                        </div>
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
                            disabled={!isApproved || saving}
                            className="flex-1 bg-teal-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                        >
                            {saving ? 'Saving...' : 'Save Therapy'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MultipleTimeParameterScreen;
