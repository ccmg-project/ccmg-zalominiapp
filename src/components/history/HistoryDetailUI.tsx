import React, { useState } from 'react';
import { Page, Header, Box, Text, Sheet, Icon } from 'zmp-ui';
import { ChevronLeft, ChevronRight, List } from 'lucide-react';

import { IExamHistoryDetailData, IHistoryDetailOption, IHistoryDetailQuestion } from '@/api/examApi';

interface HistoryDetailUIProps {
    data: IExamHistoryDetailData;
}

export const HistoryDetailUI: React.FC<HistoryDetailUIProps> = ({ data }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [sheetVisible, setSheetVisible] = useState(false);

    const currentQ = data.details[currentIndex];

    const handleNext = () => {
        if (currentIndex < data.details.length - 1) setCurrentIndex(currentIndex + 1);
    };

    const handlePrev = () => {
        if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
    };

    const getQuestionStatusColor = (q: IHistoryDetailQuestion) => {
        if (q.isSkipped || q.chosenOption === null) return 'bg-gray-300';
        if (q.isCorrect) return 'bg-green-500';
        return 'bg-red-500';
    };

    const getOptionStyles = (option: IHistoryDetailOption) => {
        const isSelected = currentQ.chosenOption === option.key;
        const isCorrect = option.isCorrect;

        if (isCorrect) {
            return {
                container: 'bg-green-100 border-green-500',
                circle: 'bg-green-500 text-white',
                text: 'text-black'
            };
        }

        if (isSelected && !isCorrect) {
            return {
                container: 'bg-red-100 border-red-500',
                circle: 'bg-red-500 text-white',
                text: 'text-black'
            };
        }

        return {
            container: 'bg-white border-gray-300',
            circle: 'bg-blue-100 text-black',
            text: 'text-black'
        };
    };

    return (
        <Page className="bg-slate-50 relative flex flex-col h-full">
            <Header title="" showBackIcon={true} />

            {/* Top Navigation for Questions */}
            <Box className="px-4 py-2 flex overflow-x-auto hide-scrollbar space-x-3 items-center">
                {data.details.map((q, idx) => {
                    const isCurrent = idx === currentIndex;
                    const statusColor = getQuestionStatusColor(q);
                    const displayNum = idx + 1;

                    return (
                        <div
                            key={q.questionId}
                            onClick={() => setCurrentIndex(idx)}
                            className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white font-medium text-sm transition-all relative ${statusColor} ${isCurrent ? 'ring-2 ring-offset-2 ring-blue-500' : 'opacity-80'}`}
                        >
                            {displayNum}
                            {q.isSkipped && (
                                <div className="absolute w-3 h-3 bg-blue-500 rounded-full bottom-0 right-0 transform translate-x-1 translate-y-1 flex items-center justify-center">
                                    <Icon icon="zi-lock" size={8} className="text-white" />
                                </div>
                            )}
                        </div>
                    );
                })}
            </Box>

            {/* Question Content */}
            <Box className="px-4 py-4 flex-1 overflow-y-auto">
                <Text className="font-bold text-lg mt-6 mb-6">Câu hỏi {currentIndex + 1} :</Text>

                <Box className="bg-white rounded-xl p-5 shadow-sm mb-6 border border-gray-100">
                    <Text className="font-bold text-base leading-relaxed">
                        {currentQ.content}
                    </Text>
                </Box>

                <Text className="text-gray-500 text-sm mb-4 font-medium uppercase">GIẢI THÍCH:</Text>
                {currentQ.explanation && (
                    <Text className="text-gray-700 text-sm mb-6 whitespace-pre-line">{currentQ.explanation}</Text>
                )}

                {/* Options */}
                <div className="space-y-4 mb-20">
                    {currentQ.options.map(opt => {
                        const styles = getOptionStyles(opt);
                        return (
                            <div
                                key={opt.key}
                                className={`flex items-center p-3 rounded-full border-2 transition-all ${styles.container}`}
                            >
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold mr-4 ${styles.circle}`}>
                                    {opt.key}
                                </div>
                                <Text className={`font-medium ${styles.text} flex-1`}>{opt.text}</Text>
                            </div>
                        );
                    })}
                </div>
            </Box>

            {/* Bottom Navigation */}
            <Box className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 flex items-center justify-between pb-8 pt-4 z-10">
                <button
                    onClick={handlePrev}
                    disabled={currentIndex === 0}
                    className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center disabled:opacity-50"
                >
                    <ChevronLeft className="text-blue-600" size={24} />
                </button>

                <button
                    onClick={() => setSheetVisible(true)}
                    className="flex-1 mx-4 bg-blue-100 py-3 rounded-full flex items-center justify-center font-bold text-blue-900 shadow-sm"
                >
                    <List className="mr-2" size={20} />
                    Xem lại câu trả lời
                </button>

                <button
                    onClick={handleNext}
                    disabled={currentIndex === data.details.length - 1}
                    className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center disabled:opacity-50"
                >
                    <ChevronRight className="text-blue-600" size={24} />
                </button>
            </Box>

            {/* Bottom Sheet for Answers Review */}
            <Sheet
                visible={sheetVisible}
                onClose={() => setSheetVisible(false)}
                autoHeight
                mask
                maskClosable
                swipeToClose
            >
                <Box className="p-4 bg-white rounded-t-3xl pt-6 pb-8">
                    <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto mb-6"></div>

                    <div className="space-y-4 max-h-[60vh] overflow-y-auto hide-scrollbar">
                        {data.details.map((q, idx) => {
                            const displayNum = idx + 1;
                            return (
                                <div key={q.questionId} className="flex items-center border-b border-gray-100 pb-4">
                                    <Text className="w-16 font-bold text-base">CÂU {displayNum}</Text>
                                    <div className="flex-1 flex justify-around">
                                        {['A', 'B', 'C', 'D'].map(optKey => {
                                            let circleClass = 'bg-blue-100 text-black';

                                            const optionData = q.options.find(o => o.key === optKey);
                                            const isCorrect = optionData?.isCorrect;
                                            const isSelected = q.chosenOption === optKey;

                                            if (isCorrect) {
                                                circleClass = 'bg-green-500 text-white';
                                            } else if (isSelected && !isCorrect) {
                                                circleClass = 'bg-red-500 text-white';
                                            }

                                            return (
                                                <div
                                                    key={optKey}
                                                    onClick={() => {
                                                        setCurrentIndex(idx);
                                                        setSheetVisible(false);
                                                    }}
                                                    className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm cursor-pointer ${circleClass}`}
                                                >
                                                    {optKey}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="mt-8 flex justify-center pb-4">
                        <button
                            onClick={() => setSheetVisible(false)}
                            className="px-8 py-3 bg-blue-100 text-blue-900 font-bold rounded-full"
                        >
                            QUAY LẠI
                        </button>
                    </div>
                </Box>
            </Sheet>
        </Page>
    );
};
