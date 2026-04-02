import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const PatientScreen = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    useEffect(() => {
        // Redirect to parameter list when patient page loads
        if (id) {
            navigate(`/patient/${id}/parameters`, { replace: true });
        }
    }, [id, navigate]);

    return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
                <p className="text-gray-500">Loading patient details...</p>
            </div>
        </div>
    );
};

export default PatientScreen;
