import { Page, Box, Text, useNavigate } from "zmp-ui";
import { PageHeader } from "@/components/common";

const TermOfUse = () => {
  const navigate = useNavigate();

  return (
    <Page className="bg-transparent relative flex flex-col h-screen">
      <PageHeader
        title="Điều khoản sử dụng"
        showBackIcon
        onBackClick={() => navigate(-1)}
      />

      <Box className="bg-[#EEF5FA] flex-1 overflow-y-auto pt-[75px] px-4 pb-24">
        <Box className="bg-white rounded-2xl p-6 shadow-sm">
          <Box className="mb-8">
            {/* Last Updated */}
            <Text size="small" className="text-[#4A708B] mb-2 font-medium">
              Cập nhật lần cuối: 24/05/2024
            </Text>

            {/* Main Title */}
            <Text.Title size="xLarge" className="font-bold text-[#202244] mb-2">
              Điều khoản và Điều kiện
            </Text.Title>
            <Box className="w-[48px] h-[4px] bg-[#C8D9E5] rounded-full"></Box>
          </Box>

          <Box className="space-y-5">
            {/* Section 1 */}
            <Box>
              <Box className="flex items-center mb-3">
                <Box className="w-6 h-6 rounded-full bg-[#C8D9E6] flex items-center justify-center mr-3 text-[#202244] font-bold text-xs">
                  1
                </Box>
                <Text.Title
                  size="large"
                  className="font-secondary font-bold text-base text-[#202244]"
                >
                  Chấp nhận điều khoản
                </Text.Title>
              </Box>
              <Text className="text-[#545454] font-secondary text-sm text-justify">
                Chào mừng bạn đến với ứng dụng giáo dục của chúng tôi. Bằng cách
                tải xuống, cài đặt hoặc sử dụng ứng dụng, bạn đồng ý tuân thủ và
                chịu sự ràng buộc bởi các điều khoản sử dụng này. Nếu bạn không
                đồng ý với bất kỳ phần nào của các điều khoản này, vui lòng
                không sử dụng dịch vụ của chúng tôi.
              </Text>
            </Box>

            {/* Section 2 */}
            <Box>
              <Box className="flex items-center mb-3">
                <Box className="w-6 h-6 rounded-full bg-[#C8D9E6] flex items-center justify-center mr-3 text-[#202244] font-bold text-xs">
                  2
                </Box>
                <Text.Title
                  size="large"
                  className="font-secondary font-bold text-base text-[#202244]"
                >
                  Quyền sở hữu trí tuệ
                </Text.Title>
              </Box>
              <Text className="text-[#545454] font-secondary text-sm text-justify">
                Tất cả nội dung có trong ứng dụng này, bao gồm nhưng không giới
                hạn ở văn bản, đồ họa, logo, biểu tượng, hình ảnh, clip âm thanh
                và phần mềm, là tài sản của chúng tôi hoặc các nhà cung cấp nội
                dung của chúng tôi và được bảo vệ bởi luật sở hữu trí tuệ quốc
                tế.
              </Text>
              <Box className="h-4" /> {/* Spacing */}
              <Text className="text-[#545454] font-secondary text-sm text-justify">
                Bạn không được sao chép, phân phối, sửa đổi hoặc tạo các tác
                phẩm phái sinh từ bất kỳ nội dung nào mà không có sự cho phép
                trước bằng văn bản của chúng tôi.
              </Text>
            </Box>

            {/* Section 3 */}
            <Box>
              <Box className="flex items-center mb-3">
                <Box className="w-6 h-6 rounded-full bg-[#C8D9E6] flex items-center justify-center mr-3 text-[#202244] font-bold text-xs">
                  3
                </Box>
                <Text.Title
                  size="large"
                  className="font-secondary font-bold text-base text-[#202244]"
                >
                  Tài khoản người dùng
                </Text.Title>
              </Box>
              <Text className="text-[#545454] font-secondary text-sm text-justify">
                Khi tạo tài khoản, bạn có trách nhiệm duy trì tính bảo mật của
                tài khoản và mật khẩu của mình. Bạn đồng ý chịu trách nhiệm cho
                tất cả các hoạt động xảy ra dưới tài khoản của mình. Chúng tôi
                có quyền từ chối dịch vụ hoặc chấm dứt tài khoản theo quyết định
                riêng của mình.
              </Text>
            </Box>
          </Box>
        </Box>
      </Box>
    </Page>
  );
};

export default TermOfUse;
