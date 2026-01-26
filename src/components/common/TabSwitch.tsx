import React from 'react';
import { Box } from 'zmp-ui';

export interface Tab {
    key: string;
    label: string;
}

interface TabSwitchProps {
    tabs: Tab[];
    activeTab: string;
    onChange: (key: string) => void;
}

const TabSwitch: React.FC<TabSwitchProps> = ({ tabs, activeTab, onChange }) => {
    return (
        <Box className="bg-[#E9EBED] p-1 rounded-full flex relative mb-6">
            {tabs.map((tab) => (
                <div
                    key={tab.key}
                    onClick={() => onChange(tab.key)}
                    className={`flex-1 text-center py-2 rounded-full text-[15px] font-medium transition-all duration-200 cursor-pointer select-none ${activeTab === tab.key
                            ? 'bg-white text-black shadow-sm font-bold'
                            : 'text-gray-500 bg-transparent'
                        }`}
                >
                    {tab.label}
                </div>
            ))}
        </Box>
    );
};

export default TabSwitch;
