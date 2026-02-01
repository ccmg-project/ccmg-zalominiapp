import React from 'react';
import { Box } from 'zmp-ui';
import { useNavigate } from 'react-router-dom';
import { Essay } from '@/types/Essay';

interface EssayCardProps {
    essay: Essay;
    questionNumber: number;
}

const EssayCard: React.FC<EssayCardProps> = ({ essay, questionNumber }) => {
    const navigate = useNavigate();

    const handleClick = () => {
        navigate(`/essay/${essay.id}`);
    };

    return (
        <Box
            onClick={handleClick}
            className="bg-white rounded-xl p-4 mb-3"
            style={{
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.08)',
            }}
        >
            <div className="flex flex-col gap-2">
                {/* Question Number and Category */}
                <div className="flex items-center gap-2">
                    <span className="text-blue-600 font-bold text-base">
                        Câu {questionNumber}
                    </span>
                    <span className="text-gray-400 text-sm">
                        {essay.category}
                    </span>
                </div>

                {/* Question Content */}
                <p className="text-gray-700 text-sm leading-relaxed line-clamp-2">
                    {essay.content}
                </p>
            </div>
        </Box>
    );
};

export default EssayCard;
