import React from "react";
import Lottie from "lottie-react";
import { Page, Box, Text, Button } from "zmp-ui";
import { useNavigate } from "react-router-dom";
import CommingSoonJSON from "@/assets/data/coming-soon.json";

const CommingSoonPage: React.FC = () => {
  const navigate = useNavigate();


  return (
    <Page className="flex flex-col items-center justify-center min-h-screen bg-[#F4F7F9] px-6">
      {/* Lottie animation */}
      <Box className="w-64 h-64">
        <Lottie
          animationData={CommingSoonJSON}
          loop
          autoplay
          style={{ width: "100%", height: "100%" }}
        />
      </Box>

      {/* Text */}
      <Box className="text-center mb-8">
        <Text
          className="text-gray-400 leading-relaxed"
          style={{ fontSize: 14 }}
        >
          Chúng tôi đang nỗ lực hoàn thiện tính năng này.{"\n"}Vui lòng quay lại
          sau nhé!
        </Text>
      </Box>

      {/* Back Button */}
      <Button
        onClick={() => navigate(-1)}
        style={{
          backgroundColor: "#006AF5",
          color: "#fff",
          borderRadius: 999,
          padding: "12px 40px",
          fontWeight: 600,
          fontSize: 15,
          border: "none",
        }}
      >
        ← Quay lại
      </Button>
    </Page>
  );
};

export default CommingSoonPage;
