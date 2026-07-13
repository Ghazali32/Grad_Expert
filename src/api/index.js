import axios from 'axios';
import Config from '../config';

const sendOtp = async ({ mobile, countryCode = '91', role = 'expert' }) => {
    try {
        const res = await axios.post(`${Config.url}/api/auth/request-sms-otp`, {
            mobile,
            countryCode,
            role,
        });
        return {
            Status: 'success',
            requestId: res.data.requestId,
            maskedPhone: res.data.maskedPhone,
            expiresIn: res.data.expiresIn,
            message: res.data.message,
        };
    } catch (e) {
        console.error('Send OTP error:', e.response || e);
        if (e.response) {
            return { Status: 'error', ...e.response.data };
        }
        return { Status: 'error', message: 'Network Error' };
    }
};

const verifyOtp = async ({ mobile, otp, requestId, role = 'expert', countryCode = '91' }) => {
    try {
        const res = await axios.post(`${Config.url}/api/auth/verify-sms-otp`, {
            mobile,
            otp,
            requestId,
            role,
            countryCode,
        });
        return {
            Status: 'success',
            token: res.data.token,
            expertId: res.data.userId,
            userType: res.data.userType,
            message: res.data.message,
        };
    } catch (e) {
        console.error('Verify OTP error:', e.response || e);
        if (e.response) {
            return { Status: 'error', ...e.response.data };
        }
        return { Status: 'error', message: 'Network Error' };
    }
};

const getUserForDashboard = async ({ expertId, day, filterType }) => {
    try {
        const res = await axios.post(`${Config.url}/api/expert/connectedUsersDashboard`, {
            expertId,
            day,
            filterType
        });
        return { status: 'success', patientList: res.data.connectedUserList };
    } catch (e) {
        if (e.response && e.response.data) {
            return { status: 'error', ...e.response.data };
        }
        return { status: 'error', message: e.message };
    }
};

const getPatientParameterDetails = async ({ userId, day, token }) => {
    try {
        const res = await axios.post(
            `${Config.url}/api/patient/userParaDetails`,
            { userId, day },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        return {
            status: 'success',
            form1Details: res.data.form1Details,
            form2Details: res.data.form2Details,
        };
    } catch (e) {
        if (e.response?.data) {
            return { status: 'error', ...e.response.data };
        }
        return { status: 'error', message: e.message };
    }
};

const getParameterList = async ({ userId, token }) => {
    try {
        const res = await axios.post(
            `${Config.url}/api/dashboard/userDshboard`,
            { userId },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        return { status: 'success', parameterList: res.data.dayEntryList };
    } catch (e) {
        if (e.response?.data) {
            return { status: 'error', ...e.response.data };
        }
        return { status: 'error', message: e.message };
    }
};

const checkUserIsApprove = async ({ userId, token }) => {
    try {
        const res = await axios.post(
            `${Config.url}/api/auth/checkUserIsApprove`,
            { userId },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        return { status: res.data.status, message: res.data.message };
    } catch (e) {
        if (e.response?.data) {
            return { status: 'error', ...e.response.data };
        }
        return { status: 'error', message: e.message };
    }
};

const getUser = async ({ userId, token }) => {
    try {
        const res = await axios.post(
            `${Config.url}/api/auth/getuser`,
            { userId },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        return { status: 'success', patientDetails: res.data.userDetails };
    } catch (e) {
        if (e.response?.data) {
            return { status: 'error', ...e.response.data };
        }
        return { status: 'error', message: e.message };
    }
};

const addParameter1 = async (data, token) => {
    try {
        const res = await axios.post(
            `${Config.url}/api/parameter/parameter1`,
            data,
            { headers: { Authorization: `Bearer ${token}` } }
        );
        return { status: 'success' };
    } catch (e) {
        if (e.response?.data) {
            return { status: 'error', ...e.response.data };
        }
        return { status: 'error', message: e.message };
    }
};

const addParameter2 = async (data, token) => {
    try {
        const res = await axios.post(
            `${Config.url}/api/parameter/parameter2`,
            data,
            { headers: { Authorization: `Bearer ${token}` } }
        );
        return { status: 'success' };
    } catch (e) {
        if (e.response?.data) {
            return { status: 'error', ...e.response.data };
        }
        return { status: 'error', message: e.message };
    }
};

const updateParameter1 = async (data, token) => {
    try {
        const res = await axios.post(
            `${Config.url}/api/parameter/updateParameter1`,
            data,
            { headers: { Authorization: `Bearer ${token}` } }
        );
        return { status: 'success' };
    } catch (e) {
        if (e.response?.data) {
            return { status: 'error', ...e.response.data };
        }
        return { status: 'error', message: e.message };
    }
};

const updateParameter2 = async (data, token) => {
    try {
        const res = await axios.post(
            `${Config.url}/api/parameter/updateParameter2`,
            data,
            { headers: { Authorization: `Bearer ${token}` } }
        );
        return { status: 'success' };
    } catch (e) {
        if (e.response?.data) {
            return { status: 'error', ...e.response.data };
        }
        return { status: 'error', message: e.message };
    }
};

const getParameter1ById = async ({ parameterId, token }) => {
    try {
        const res = await axios.post(
            `${Config.url}/api/parameter/getParameter1ById`,
            { parameterId },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        return { status: 'success', parameter1Details: res.data.parameter1DetailsById };
    } catch (e) {
        if (e.response?.data) {
            return { status: 'error', ...e.response.data };
        }
        return { status: 'error', message: e.message };
    }
};

const getParameter2ById = async ({ parameterId, token }) => {
    try {
        const res = await axios.post(
            `${Config.url}/api/parameter/getParameter2ById`,
            { parameterId },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        return { status: 'success', parameter2Details: res.data.parameter2DetailsById };
    } catch (e) {
        if (e.response?.data) {
            return { status: 'error', ...e.response.data };
        }
        return { status: 'error', message: e.message };
    }
};

const getRecommendationList = async ({ userId, day, token }) => {
    try {
        const res = await axios.post(
            `${Config.url}/api/recomdation/getRecomdatiion`,
            { userId, day },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        return { status: 'success', recommendationList: res.data.recomdationDetails || [] };
    } catch (e) {
        if (e.response?.data) {
            return { status: 'error', ...e.response.data };
        }
        return { status: 'error', message: e.message };
    }
};

const addRecommendation = async (data, token) => {
    try {
        const res = await axios.post(
            `${Config.url}/api/recomdation/sendRecomdation`,
            data,
            { headers: { Authorization: `Bearer ${token}` } }
        );
        return { status: 'success', message: res.data.message };
    } catch (e) {
        if (e.response?.data) {
            return { status: 'error', ...e.response.data };
        }
        return { status: 'error', message: e.message };
    }
};

const searchNonConnectedPatient = async ({ userNameAndMobileNumber, token }) => {
    try {
        const res = await axios.post(
            `${Config.url}/api/expert/searchNotConnectedUsers`,
            { userNameAndMobileNumber },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        return { status: 'success', patientList: res.data.searchedUsersList || [] };
    } catch (e) {
        if (e.response?.data) {
            return { status: 'error', ...e.response.data };
        }
        return { status: 'error', message: e.message };
    }
};

const addPatientToConnected = async ({ userId, expertId, token }) => {
    try {
        const res = await axios.post(
            `${Config.url}/api/expert/connection`,
            { userId, expertId },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        return { status: 'success', message: res.data.message };
    } catch (e) {
        if (e.response?.data) {
            return { status: 'error', ...e.response.data };
        }
        return { status: 'error', message: e.message };
    }
};

export default {
    sendOtp,
    verifyOtp,
    getUserForDashboard,
    getPatientParameterDetails,
    getParameterList,
    checkUserIsApprove,
    getUser,
    addParameter1,
    addParameter2,
    updateParameter1,
    updateParameter2,
    getParameter1ById,
    getParameter2ById,
    getRecommendationList,
    addRecommendation,
    searchNonConnectedPatient,
    addPatientToConnected,
};
