import { Page, Box, useNavigate } from "zmp-ui";
import { PageHeader } from "@/components/common";
import { designSystem } from "@/constants/designSystem";
import { t } from "@/i18n";
import { AudioSettingItem } from "@/components/account";
import { useAudioMode } from "@/hooks/useAudioMode";
import { RiVolumeUpLine, RiVolumeMuteLine } from "@remixicon/react";

// Trang cài đặt cấu hình âm thanh cho phép người dùng lựa chọn bật hoặc tắt loa
const AudioSettings = () => {
  const navigate = useNavigate();
  const { isMuted, setMuted } = useAudioMode();

  // Hàm xử lý khi người dùng chọn chế độ âm thanh
  const handleSelectMode = (muted: boolean) => {
    setMuted(muted);
    setTimeout(() => {
      navigate(-1);
    }, 200);
  };

  const options = [
    { muted: false, name: t("audioSettings.turnOn"), icon: RiVolumeUpLine },
    { muted: true, name: t("audioSettings.turnOff"), icon: RiVolumeMuteLine },
  ] as const;

  return (
    <Page className="bg-transparent relative flex flex-col h-screen">
      <PageHeader
        title={t("audioSettings.title")}
        showBackIcon
        onBackClick={() => navigate(-1)}
      />

      <Box
        className="flex-1 overflow-y-auto pt-4 px-4 pb-4 no-scrollbar"
        style={{ backgroundColor: designSystem.colors.brand.background }}
      >
        <Box className="bg-white rounded-2xl overflow-hidden shadow-sm">
          {options.map((opt) => (
            <AudioSettingItem
              key={opt.muted ? "muted" : "voice"}
              icon={opt.icon}
              name={opt.name}
              isSelected={isMuted === opt.muted}
              onClick={() => handleSelectMode(opt.muted)}
            />
          ))}
        </Box>
      </Box>
    </Page>
  );
};

export default AudioSettings;
