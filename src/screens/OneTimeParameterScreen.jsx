import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { FiArrowLeft, FiUpload } from 'react-icons/fi';
import toast from 'react-hot-toast';

import API from '../api';
import { useAuth } from '../store/AuthContext';
import Loader from '../components/Loader';
import NoDataCard from '../components/NoDataCard';

const OneTimeParameterScreen = () => {
    const { patientId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { token } = useAuth();

    const date = location.state?.date || new Date().toLocaleDateString('en-GB', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).split('/').reverse().join(' ');

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    // Form states
    const [discomforts, setDiscomforts] = useState('');
    const [feedback, setFeedback] = useState('');
    const [urineSample, setUrineSample] = useState('');
    const [dialysisChecked, setDialysisChecked] = useState('no');
    const [kftDone, setKftDone] = useState('no');
    const [creatinine, setCreatinine] = useState('');
    const [sodium, setSodium] = useState('');
    const [potassium, setPotassium] = useState('');
    const [urea, setUrea] = useState('');
    const [hemoglobin, setHemoglobin] = useState('');
    const [uploadFile, setUploadFile] = useState(null);

    // Parameter details
    const [parameter1Details, setParameter1Details] = useState(null);
    const [parameter2Details, setParameter2Details] = useState([]);
    const [isApproved, setIsApproved] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        try {
            // Check if approved
            const approveRes = await API.checkUserIsApprove({ userId: patientId, token });
            setIsApproved(approveRes.status === 'approved');

            // Fetch parameter details
            const detailRes = await API.getPatientParameterDetails({
                userId: patientId,
                day: date,
                token
            });

            if (detailRes.status === 'success') {
                const form1 = Array.isArray(detailRes.form1Details)
                    ? (detailRes.form1Details.length > 0 ? detailRes.form1Details[0] : null)
                    : detailRes.form1Details;
                setParameter1Details(form1);
                setParameter2Details(detailRes.form2Details || []);

                // Populate form if editing
                if (form1) {
                    setDiscomforts(form1.discomforts || '');
                    setFeedback(form1.feedback || '');
                    setUrineSample(form1.urineOutputs ? String(form1.urineOutputs) : '');
                    setDialysisChecked(form1.goForDialysisToday || 'no');
                    setKftDone(form1.kFTDone || 'no');
                    setCreatinine(form1.kFTValue?.creatinine || '');
                    setSodium(form1.kFTValue?.sodium || '');
                    setPotassium(form1.kFTValue?.potassium || '');
                    setUrea(form1.kFTValue?.urea || '');
                    setHemoglobin(form1.kFTValue?.hemoglobin || '');
                    setUploadFile(form1.uploadFile);
                    setIsEditing(true);
                }
            }
        } catch (error) {
            toast.error('Failed to fetch parameter data');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            fetchData();
        }
    }, [patientId, token]);

    const validateForm = () => {
        const numberFormat = /^[0-9]*\.?[0-9]+$/;

        if (urineSample.trim() && !urineSample.trim().match(numberFormat)) {
            toast.error('Invalid urine sample value. Please enter a valid number.');
            return false;
        }

        return true;
    };

    const handleSave = async () => {
        if (!isApproved) {
            toast.error('This patient is not approved. Cannot add or edit parameters');
            return;
        }

        if (!validateForm()) {
            return;
        }

        setSaving(true);
        try {
            const submitData = {
                discomforts: discomforts.trim(),
                feedback: feedback.trim(),
                urineOutputs: urineSample.trim() || null,
                goForDialysisToday: dialysisChecked,
                kFTDone: kftDone,
                kFTValue: {
                    creatinine,
                    sodium,
                    potassium,
                    urea,
                    hemoglobin,
                },
                day: date,
                userId: patientId,
                uploadFile: uploadFile || null,
            };

            if (isEditing && parameter1Details?._id) {
                submitData.parameter1Id = parameter1Details._id;
                const res = await API.updateParameter1(submitData, token);
                if (res.status === 'success') {
                    toast.success('Parameter updated successfully');
                    navigate(`/patient/${patientId}/parameters`);
                } else {
                    toast.error(res.message || 'Failed to update parameter');
                }
            } else {
                const res = await API.addParameter1(submitData, token);
                if (res.status === 'success') {
                    toast.success('Parameter added successfully');
                    navigate(`/patient/${patientId}/parameters`);
                } else {
                    toast.error(res.message || 'Failed to add parameter');
                }
            }
        } catch (error) {
            toast.error('An error occurred while saving parameter');
            console.error(error);
        } finally {
            setSaving(false);
        }
    };

    const handleAddTherapy = () => {
        navigate(`/patient/${patientId}/parameters/therapy/add`, {
            state: { date, patientId, type: 'create' }
        });
    };

    const handleEditTherapy = (therapyId) => {
        navigate(`/patient/${patientId}/parameters/therapy/${therapyId}`, {
            state: { date, patientId, type: 'update', therapyId }
        });
    };

    if (loading) {
        return <Loader />;
    }

    return (
        <div className="min-h-screen bg-gray-100 pb-12">
            {/* Header */}
            <div className="bg-teal-600 text-white py-8 px-6">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-white mb-4 hover:opacity-80"
                >
                    <FiArrowLeft size={20} /> Back
                </button>
                <h1 className="text-3xl font-bold">Enter Parameters</h1>
                <p className="text-teal-100 mt-1">Date: {date}</p>
            </div>

            {/* Content */}
            <div className="max-w-2xl mx-auto px-6 py-8">
                {!isApproved && (
                    <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                        This patient is not approved. Cannot add or edit parameters.
                    </div>
                )}

                {/* Parameter 1 Form */}
                <div className="bg-white rounded-lg p-6 border-2 border-teal-600 mb-6">
                    <h2 className="text-xl font-bold text-teal-600 mb-4">Patient Parameters</h2>

                    {/* Comforts / Discomforts */}
                    <div className="mb-4">
                        <label className="block text-gray-700 font-semibold mb-2">
                            Comforts / Discomforts
                        </label>
                        <textarea
                            value={discomforts}
                            onChange={(e) => setDiscomforts(e.target.value)}
                            rows={3}
                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                            placeholder="Describe any comforts or discomforts..."
                        />
                    </div>

                    {/* 24hr Feedback / Query */}
                    <div className="mb-4">
                        <label className="block text-gray-700 font-semibold mb-2">
                            24hr Feedback / Query
                        </label>
                        <textarea
                            value={feedback}
                            onChange={(e) => setFeedback(e.target.value)}
                            rows={3}
                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                            placeholder="Enter 24hr feedback or query..."
                        />
                    </div>

                    {/* Urine Sample */}
                    <div className="mb-4">
                        <label className="block text-gray-700 font-semibold mb-2">
                            24 hrs Urine Output (ml)
                        </label>
                        <input
                            type="number"
                            value={urineSample}
                            onChange={(e) => setUrineSample(e.target.value)}
                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                            placeholder="Enter urine output"
                            min="0"
                            step="0.01"
                        />
                    </div>

                    {/* Dialysis Checkbox */}
                    <div className="mb-4">
                        <label className="block text-gray-700 font-semibold mb-3">
                            Going for Dialysis Today?
                        </label>
                        <div className="flex gap-4">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="radio"
                                    name="dialysis"
                                    value="yes"
                                    checked={dialysisChecked === 'yes'}
                                    onChange={(e) => setDialysisChecked(e.target.value)}
                                    className="w-4 h-4"
                                />
                                <span>Yes</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="radio"
                                    name="dialysis"
                                    value="no"
                                    checked={dialysisChecked === 'no'}
                                    onChange={(e) => setDialysisChecked(e.target.value)}
                                    className="w-4 h-4"
                                />
                                <span>No</span>
                            </label>
                        </div>
                    </div>

                    {/* KFT Done */}
                    <div className="mb-4">
                        <label className="block text-gray-700 font-semibold mb-3">
                            KFT Done?
                        </label>
                        <div className="flex gap-4">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="radio"
                                    name="kft"
                                    value="yes"
                                    checked={kftDone === 'yes'}
                                    onChange={(e) => setKftDone(e.target.value)}
                                    className="w-4 h-4"
                                />
                                <span>Yes</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="radio"
                                    name="kft"
                                    value="no"
                                    checked={kftDone === 'no'}
                                    onChange={(e) => setKftDone(e.target.value)}
                                    className="w-4 h-4"
                                />
                                <span>No</span>
                            </label>
                        </div>
                    </div>

                    {/* KFT Values */}
                    {kftDone === 'yes' && (
                        <div className="space-y-4 p-4 bg-teal-50 rounded-lg mb-4">
                            <h3 className="font-semibold text-gray-700">KFT Values</h3>

                            <div>
                                <label className="block text-gray-700 font-semibold mb-2">
                                    Creatinine
                                </label>
                                <input
                                    type="number"
                                    value={creatinine}
                                    onChange={(e) => setCreatinine(e.target.value)}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                    placeholder="Enter creatinine value"
                                    step="0.01"
                                />
                            </div>

                            <div>
                                <label className="block text-gray-700 font-semibold mb-2">
                                    Sodium
                                </label>
                                <input
                                    type="number"
                                    value={sodium}
                                    onChange={(e) => setSodium(e.target.value)}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                    placeholder="Enter sodium value"
                                    step="0.01"
                                />
                            </div>

                            <div>
                                <label className="block text-gray-700 font-semibold mb-2">
                                    Potassium
                                </label>
                                <input
                                    type="number"
                                    value={potassium}
                                    onChange={(e) => setPotassium(e.target.value)}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                    placeholder="Enter potassium value"
                                    step="0.01"
                                />
                            </div>

                            <div>
                                <label className="block text-gray-700 font-semibold mb-2">
                                    Urea
                                </label>
                                <input
                                    type="number"
                                    value={urea}
                                    onChange={(e) => setUrea(e.target.value)}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                    placeholder="Enter urea value"
                                    step="0.01"
                                />
                            </div>

                            <div>
                                <label className="block text-gray-700 font-semibold mb-2">
                                    Hemoglobin
                                </label>
                                <input
                                    type="number"
                                    value={hemoglobin}
                                    onChange={(e) => setHemoglobin(e.target.value)}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
                                    placeholder="Enter hemoglobin value"
                                    step="0.01"
                                />
                            </div>
                        </div>
                    )}

                    {/* Upload File */}
                    <div className="mt-4">
                        <label className="block text-gray-700 font-semibold mb-2">
                            Upload Reports
                        </label>
                        <div className="flex items-center gap-2">
                            <input
                                type="file"
                                id="file-upload"
                                onChange={(e) => setUploadFile(e.target.files?.[0])}
                                className="hidden"
                            />
                            <label
                                htmlFor="file-upload"
                                className="flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg cursor-pointer hover:bg-blue-200 transition"
                            >
                                <FiUpload size={18} />
                                Choose File
                            </label>
                            {uploadFile && (
                                <span className="text-gray-600 text-sm">{uploadFile.name}</span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Therapy Parameters */}
                <div className="bg-white rounded-lg p-6 border-2 border-teal-600 mb-6">
                    <h2 className="text-xl font-bold text-teal-600 mb-4">Therapy Parameters</h2>

                    {parameter2Details.length > 0 ? (
                        <div className="space-y-3 mb-4">
                            {parameter2Details.map((therapy, index) => (
                                <div
                                    key={index}
                                    className="bg-gray-50 p-4 rounded-lg flex items-center justify-between"
                                >
                                    <div>
                                        <p className="font-semibold text-gray-700">
                                            Therapy {index + 1}
                                        </p>
                                        <p className="text-sm text-gray-500">
                                            {therapy.gradTherapy || 'Grad Therapy'}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => handleEditTherapy(therapy._id)}
                                        className="px-3 py-1 bg-teal-100 text-teal-700 rounded text-sm font-semibold hover:bg-teal-200 transition"
                                    >
                                        Edit
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="mb-4 bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                            <NoDataCard Data="No Therapy Parameters Added" />
                        </div>
                    )}

                    <button
                        onClick={handleAddTherapy}
                        className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition cursor-pointer"
                    >
                        + Add Therapy Parameter
                    </button>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex-1 px-6 py-3 border rounded-lg font-semibold text-gray-700 hover:bg-gray-100 transition cursor-pointer"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={!isApproved || saving}
                        className="flex-1 bg-teal-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
                    >
                        {saving ? 'Saving...' : 'Save Parameters'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default OneTimeParameterScreen;
