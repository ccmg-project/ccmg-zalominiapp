import React, { useState } from 'react';
import { Page, Box, Text, Sheet } from 'zmp-ui';
import { ChevronLeft, ChevronRight, List, EyeOff, Lightbulb } from 'lucide-react';
import HistoryHeader from './HistoryHeader';

import { IExamHistoryDetailData, IHistoryDetailOption } from '@/api/examApi';

interface HistoryDetailUIProps {
    data: IExamHistoryDetailData;
}

export const HistoryDetailUI: React.FC<HistoryDetailUIProps> = ({ data }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [sheetVisible, setSheetVisible] = useState(false);
    const [showExplanation, setShowExplanation] = useState(false);

    React.useEffect(() => {
        setShowExplanation(false);
    }, [currentIndex]);

    const currentQ = data.details[currentIndex];

    const handleNext = () => {
        if (currentIndex < data.details.length - 1) setCurrentIndex(currentIndex + 1);
    };

    const handlePrev = () => {
        if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
    };

    const getOptionStyles = (option: IHistoryDetailOption) => {
        const isSelected = currentQ.chosenOption === option.key;
        const isCorrect = option.isCorrect;

        // Trường hợp người dùng có chọn đáp án này
        if (isSelected) {
            if (isCorrect) {
                // Chọn ĐÚNG: Nền xanh lá, chữ trắng
                return {
                    container: 'bg-green-50 border-green-500',
                    circle: 'bg-green-500 text-white',
                    text: 'text-green-800'
                };
            } else {
                // Chọn SAI: Nền đỏ, chữ trắng
                return {
                    container: 'bg-red-50 border-red-500',
                    circle: 'bg-red-500 text-white',
                    text: 'text-red-800'
                };
            }
        }

        // Trường hợp người dùng KHÔNG chọn đáp án này nhưng nó là ĐÁP ÁN ĐÚNG
        if (isCorrect) {
            return {
                container: 'bg-white border-green-500 border-dashed',
                circle: 'bg-green-100 text-green-600',
                text: 'text-green-700'
            };
        }

        // Các đáp án còn lại (không chọn và không đúng)
        return {
            container: 'bg-white border-gray-200',
            circle: 'bg-gray-100 text-gray-400',
            text: 'text-gray-400'
        };
    };

    return (
        <Page className="bg-slate-50 relative flex flex-col h-[70vh]">
            <HistoryHeader
                title=""
                showBack={true}
                right={
                    data.details[currentIndex]?.explanation ? (
                        <button
                            onClick={() => setShowExplanation(!showExplanation)}
                            className={`flex items-center space-x-1 px-3 py-1.5 rounded-full font-bold text-xs transition-all shadow-sm ${showExplanation
                                ? 'bg-orange-500 text-white hover:bg-orange-600'
                                : 'bg-orange-100 text-orange-600 hover:bg-orange-200'
                                }`}
                        >
                            {showExplanation ? <EyeOff size={14} /> : <Lightbulb size={14} />}
                            <span>{showExplanation ? "ẨN GIẢI THÍCH" : "GIẢI THÍCH"}</span>
                        </button>
                    ) : null
                }
            />


            {/* Question Content */}
            <Box className="px-4 py-4 flex-1 overflow-y-auto no-scrollbar">
                <Text className="font-bold text-lg mt-6 mb-6">Câu hỏi {currentIndex + 1} :</Text>

                <Box className="bg-white rounded-xl p-5 shadow-sm mb-6 border border-gray-100">
                    <Text className="font-bold text-base leading-relaxed">
                        {currentQ.content}
                    </Text>
                </Box>

                {currentQ.explanation && showExplanation && (
                    <Box className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-xl animate-in fade-in slide-in-from-top-2 duration-300">
                        <Text className="text-gray-500 text-xs mb-2 font-black uppercase tracking-wider">GIẢI THÍCH CHI TIẾT:</Text>
                        <Text className="text-gray-700 text-sm whitespace-pre-line leading-relaxed italic">
                            {currentQ.explanation}
                        </Text>
                    </Box>
                )}

                {/* Options */}
                <div className="space-y-4 mb-20">
                    {currentQ.options.map(opt => {
                        const styles = getOptionStyles(opt);
                        return (
                            <div
                                key={opt.key}
                                className={`flex items-center p-3 rounded-xl border-2 transition-all ${styles.container}`}
                            >
                                <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold mr-4 ${styles.circle}`}>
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
                <Box className="p-4 bg-white rounded-t-3xl pt-2 pb-8">

                    <div className="space-y-4 max-h-[70vh] overflow-y-auto no-scrollbar pt-2 px-1">
                        {data.details.map((q, idx) => {
                            const displayNum = idx + 1;
                            const isCurrent = currentIndex === idx;
                            const questionStatusClass = "text-gray-500";

                            return (
                                <div
                                    key={q.questionId}
                                    className={`flex items-center p-3 rounded-2xl transition-all border ${isCurrent ? "bg-blue-50 border-blue-200" : "bg-white border-gray-100"
                                        }`}
                                    onClick={() => {
                                        setCurrentIndex(idx);
                                        setSheetVisible(false);
                                    }}
                                >
                                    <div className="w-20">
                                        <Text className={`font-bold text-xs uppercase tracking-tighter ${questionStatusClass}`}>Câu {displayNum}</Text>
                                    </div>

                                    <div className="flex-1 flex justify-around">
                                        {['A', 'B', 'C', 'D'].map(optKey => {
                                            const isSelected = q.chosenOption === optKey;
                                            const correctOption = q.options.find(o => o.isCorrect);
                                            const isCorrect = correctOption?.key === optKey;

                                            let circleClass = 'bg-gray-50 text-gray-400 border-gray-100';

                                            if (isSelected) {
                                                if (isCorrect) {
                                                    circleClass = 'bg-green-500 text-white border-green-500 shadow-sm shadow-green-200';
                                                } else {
                                                    circleClass = 'bg-red-500 text-white border-red-500 shadow-sm shadow-red-200';
                                                }
                                            } else if (isCorrect) {
                                                circleClass = 'bg-green-50 text-green-600 border-green-200 border-dashed';
                                            }

                                            return (
                                                <div
                                                    key={optKey}
                                                    className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm border transition-all ${circleClass}`}
                                                >
                                                    {optKey}
                                                </div>
                                            );
                                        })}
                                    </div>
                                    <div className="ml-2">
                                        <ChevronRight size={16} className="text-gray-300" />
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="mt-8 flex justify-center pb-4">
                        <button
                            onClick={() => setSheetVisible(false)}
                            className="px-10 py-3 bg-gray-100 text-gray-600 font-bold rounded-full hover:bg-gray-200 transition-colors"
                        >
                            ĐÓNG
                        </button>
                    </div>
                </Box>
            </Sheet>
        </Page>
    );
};
