import  { useState } from "react";
import { Page, Box, Text } from "zmp-ui";
import { CourseHeader } from "@/components/sections";

const CoursesPage = () => {
    const [searchQuery, setSearchQuery] = useState('');

    return (
        <Page className="bg-white relative flex flex-col h-screen">
            <CourseHeader
                title="Bài Học"
                searchValue={searchQuery}
                onSearchChange={setSearchQuery}
            />

            <Box className="flex-1 flex flex-col items-center justify-center px-10 text-center"> 
                <Text className="font-bold text-[24px] mb-3" style={{ color: '#141415' }}>
                    Sắp Ra Mắt
                </Text>
                
                <Text className="text-[15px] text-gray-500 leading-relaxed">
                    Chúng tôi đang nỗ lực cập nhật những bài giảng chất lượng nhất để đồng hành cùng lộ trình phát triển của bạn.
                </Text>

                <Box className="mt-4">
                     <Text className="text-[14px] text-blue-500 font-medium">
                        Tính năng sẽ khả dụng trong bản cập nhật tới
                    </Text>
                </Box>

                <Box 
                    className="mt-12 px-8 py-2.5 rounded-full bg-blue-50 text-blue-600 font-bold text-[12px] tracking-widest border border-blue-100"
                >
                    COMING SOON
                </Box>
            </Box>
        </Page>
    );
};

export default CoursesPage;