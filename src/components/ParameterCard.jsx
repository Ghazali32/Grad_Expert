import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiChevronRight } from 'react-icons/fi';
import moment from 'moment';

const ParameterCard = ({ parameter, patientId, onNavigate }) => {
    const navigate = useNavigate();

    const handleCardClick = () => {
        navigate(`/patient/${patientId}/parameters/details`, {
            state: { parameter, patientId }
        });
    };

    const handleViewRecommendations = () => {
        navigate(`/patient/${patientId}/recommendations`, {
            state: { day: parameter.day, patientId }
        });
    };

    return (
        <div
            className="bg-white rounded-lg border-2 border-teal-600 p-4 cursor-pointer hover:shadow-md transition"
            onClick={handleCardClick}
        >
            <div className="flex items-center justify-between">
                <div className="flex-1">
                    <p className="text-lg font-bold text-teal-600">{parameter.day}</p>
                    <p className="text-sm text-teal-500">
                        Created: {moment.unix(parameter.createdDate || 0).format('hh:mm A')}
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    {parameter.isEnable ? (
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                handleViewRecommendations();
                            }}
                            className="flex items-center gap-1 bg-teal-100 text-teal-700 px-3 py-1 rounded text-sm font-semibold hover:bg-teal-200"
                        >
                            ✓ Recommended
                        </button>
                    ) : (
                        <span className="text-gray-400 text-sm">Pending</span>
                    )}
                    <FiChevronRight className="text-teal-600" size={20} />
                </div>
            </div>
        </div>
    );
};

export default ParameterCard;
