import { useState, useMemo } from "react";
import { Page, Box, Spinner } from "zmp-ui";
import EssayHeader from "@/components/layout/EssayHeader";
import EssayCard from "@/components/sections/EssayCard";
import { useEssayService } from "@/hooks/useEssayService";
import { EssayGroup } from "@/types/Essay";

const EssayPage = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState<EssayGroup>('Kiến thức cơ sở');

    // Fetch essays from Firebase based on active tab
    const { essays, loading, error } = useEssayService(activeTab);

    // Filter essays based on search query
    const filteredEssays = useMemo(() => {
        if (searchQuery === '') return essays;

        return essays.filter(essay =>
            essay.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
            essay.content.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [essays, searchQuery]);

    return (
        <Page className="relative flex flex-col h-screen" style={{ backgroundColor: '#F4F5F6' }}>
            <EssayHeader
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                activeTab={activeTab}
                onTabChange={setActiveTab}
            />

            {/* Content */}
            <Box className="flex-1 overflow-y-auto pb-20 px-4 pt-4">
                {loading ? (
                    <Box className="flex justify-center items-center py-8">
                        <Spinner />
                    </Box>
                ) : error ? (
                    <Box className="text-center py-8">
                        <p className="text-red-500 mb-2">❌ {error}</p>
                        <p className="text-gray-500 text-sm">Vui lòng thử lại sau</p>
                    </Box>
                ) : filteredEssays.length > 0 ? (
                    filteredEssays.map((essay, index) => (
                        <EssayCard
                            key={essay.id}
                            essay={essay}
                            questionNumber={index + 1}
                        />
                    ))
                ) : (
                    <Box className="text-center py-8">
                        <p className="text-gray-500">Không tìm thấy câu hỏi nào</p>
                    </Box>
                )}
            </Box>
        </Page>
    );
};

export default EssayPage;