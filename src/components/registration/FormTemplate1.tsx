import React from "react";
import { DottedInput } from "./DottedInput";

import { RegistrationFormData } from "@/types/registration";

interface FormTemplate1Props {
  data: RegistrationFormData;
  onChange: (data: RegistrationFormData) => void;
}

export const FormTemplate1: React.FC<FormTemplate1Props> = ({
  data,
  onChange,
}) => {
  // Hàm loại bỏ khoảng trắng thừa ở đầu chuỗi và khoảng trắng kép liên tiếp
  const sanitizeInputString = (value: string) => {
    let cleaned = value.replace(/^\s+/, ""); // Ngăn khoảng trắng đầu chuỗi
    cleaned = cleaned.replace(/\s{2,}/g, " "); // Gộp các khoảng trắng kép liên tiếp
    return cleaned;
  };

  const updateField = (field: keyof RegistrationFormData, value: any) => {
    let cleanedValue = value;
    if (typeof value === "string") {
      cleanedValue = sanitizeInputString(value);
    } else if (value && typeof value === "object" && "description" in value) {
      cleanedValue = {
        ...value,
        description: sanitizeInputString(value.description),
      };
    }
    onChange({ ...data, [field]: cleanedValue });
  };

  const capitalizeName = (name: string) => {
    return name
      .toLowerCase()
      .split(" ")
      .filter((word) => word.length > 0) // Loại bỏ từ rỗng khi có khoảng trắng thừa
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = sanitizeInputString(e.target.value);
    // Cập nhật cả fullName và signatureName để đồng bộ
    onChange({ ...data, fullName: value, signatureName: value });
  };

  const handleNameBlur = () => {
    // Chuẩn hóa dữ liệu (viết hoa chữ cái đầu và loại bỏ khoảng trắng ở cuối)
    const capitalized = capitalizeName(data.fullName.trim());
    onChange({ ...data, fullName: capitalized, signatureName: capitalized });
  };

  const updateIdentity = (
    field: keyof RegistrationFormData["identity"],
    value: string,
  ) => {
    let cleaned = sanitizeInputString(value);
    // Đối với số CMND/CCCD/Căn cước, KHÔNG CHO PHÉP NHẬP KHOẢNG TRẮNG NÀO
    if (field === "number") {
      cleaned = value.replace(/\s/g, "");
    }
    onChange({
      ...data,
      identity: { ...data.identity, [field]: cleaned },
    });
  };

  const handleNumericChange = (
    field: keyof RegistrationFormData,
    value: string,
    maxLength: number,
  ) => {
    // Loại bỏ mọi ký tự không phải số và loại bỏ toàn bộ khoảng trắng
    const cleanValue = value.replace(/[^0-9]/g, "").slice(0, maxLength);
    onChange({ ...data, [field]: cleanValue });
  };

  const currentDate = new Date();
  const currentDay = String(currentDate.getDate()).padStart(2, "0");
  const currentMonth = String(currentDate.getMonth() + 1).padStart(2, "0");
  const currentYear = String(currentDate.getFullYear());

  return (
    <div className="flex flex-col text-[13px] sm:text-[14px] leading-relaxed text-black font-serif px-2">
      {/* Phụ lục Header */}
      <div className="text-center font-bold mb-4">
        <p className="uppercase text-[12px]">PHỤ LỤC XXI</p>
        <p className="uppercase mt-2 leading-tight">
          MẪU ĐƠN ĐĂNG KÝ DỰ THI SÁT HẠCH CẤP CHỨNG CHỈ HÀNH NGHỀ MÔI GIỚI
          <br /> BẤT ĐỘNG SẢN
        </p>
        <p className="font-normal italic text-[11px] mt-1">
          (Kèm theo Nghị định số 96/2024/NĐ-CP ngày 24 tháng 7 năm 2024 của
          Chính phủ)
        </p>
      </div>

      <div className="flex justify-between items-start mb-8 mt-4">
        {/* Photo Area */}
        <div className="w-[120px] h-[150px] border border-black flex items-center justify-center text-center p-2 shrink-0">
          <p className="text-[12px] leading-tight">(Ảnh 4x6)</p>
        </div>

        {/* National Header */}
        <div className="flex-1 text-center">
          <p className="font-bold uppercase text-[13px]">
            CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
          </p>
          <p className="font-bold text-[13px] border-b border-black inline-block pb-0.5">
            Độc lập - Tự do - Hạnh phúc
          </p>
          <div className="mt-4 italic flex justify-center items-baseline gap-0.5">
            <span className="whitespace-nowrap leading-[1.8]">Ngày</span>
            <DottedInput
              width="32px"
              value={data.day}
              type="tel"
              maxLength={2}
              placeholder={currentDay}
              onChange={(e) => handleNumericChange("day", e.target.value, 2)}
              className="mb-0"
              style={{ textAlign: "center" }}
            />
            <span className="whitespace-nowrap leading-[1.8]">tháng</span>
            <DottedInput
              width="32px"
              value={data.month}
              type="tel"
              maxLength={2}
              placeholder={currentMonth}
              onChange={(e) => handleNumericChange("month", e.target.value, 2)}
              className="mb-0"
              style={{ textAlign: "center" }}
            />
            <span className="whitespace-nowrap leading-[1.8]">năm</span>
            <DottedInput
              width="52px"
              value={data.year}
              type="tel"
              maxLength={4}
              placeholder={currentYear}
              onChange={(e) => handleNumericChange("year", e.target.value, 4)}
              className="mb-0"
              style={{ textAlign: "center" }}
            />
          </div>
        </div>
      </div>

      {/* Main Title */}
      <div className="text-center font-bold text-[15px] mb-6 px-4">
        <p className="uppercase leading-tight">
          ĐĂNG KÝ DỰ THI SÁT HẠCH CẤP CHỨNG CHỈ HÀNH NGHỀ MÔI GIỚI BẤT ĐỘNG SẢN
        </p>
      </div>

      {/* Content Body */}
      <div className="flex flex-col gap-2">
        <div className="flex justify-center">
          <div className="flex items-baseline w-[80%] max-w-[400px]">
            <span className="mr-2 italic whitespace-nowrap text-[15px]">
              Kính gửi:
            </span>
            <DottedInput
              value={data.sendTo}
              placeholder="Sở Xây dựng tỉnh/thành phố..."
              onChange={(e) => updateField("sendTo", e.target.value)}
              className="flex-1 mb-0"
            />
          </div>
        </div>

        <div className="space-y-1 mt-2">
          <DottedInput
            label={<span>1. Họ và tên:</span>}
            value={data.fullName}
            placeholder="Ví dụ: NGUYỄN VĂN A"
            onChange={handleNameChange}
            onBlur={handleNameBlur}
            autoCapitalize="words"
            style={{ textTransform: "capitalize" }}
          />
          <DottedInput
            label={<span>2. Ngày, tháng, năm sinh:</span>}
            value={data.dateOfBirth}
            placeholder="dd/mm/yyyy"
            onChange={(e) => updateField("dateOfBirth", e.target.value)}
          />
          <DottedInput
            label={<span>3. Nơi sinh:</span>}
            value={data.placeOfBirth}
            className="w-full"
            placeholder="Tỉnh / Thành phố nơi sinh"
            onChange={(e) => updateField("placeOfBirth", e.target.value)}
          />
          <DottedInput
            label={<span>4. Quốc tịch:</span>}
            value={data.nationality}
            placeholder="Việt Nam"
            onChange={(e) => updateField("nationality", e.target.value)}
          />

          <div className="flex flex-col gap-1 mb-2">
            <span className="font-medium text-[14px] text-gray-800 leading-[1.8]">
              5. CMND/CCCD/Thẻ căn cước theo quy định pháp luật về căn cước hoặc
              hộ chiếu
            </span>
            <div className="flex flex-wrap items-end gap-3 mt-1">
              <DottedInput
                label="số:"
                className="flex-[0.4] min-w-[100px] mb-0"
                value={data.identity.number}
                type="tel"
                maxLength={15}
                placeholder="12 chữ số"
                onChange={(e) => updateIdentity("number", e.target.value)}
              />
              <DottedInput
                label="cấp ngày:"
                className="flex-[0.6] min-w-[100px] mb-0"
                value={data.identity.issuedDate}
                placeholder="dd/mm/yyyy"
                onChange={(e) => updateIdentity("issuedDate", e.target.value)}
              />
            </div>
            <DottedInput
              label="tại:"
              className="w-full mt-1 mb-0"
              value={data.identity.issuedPlace}
              placeholder="Cục Cảnh sát QLHC về trật tự xã hội..."
              onChange={(e) => updateIdentity("issuedPlace", e.target.value)}
            />
          </div>

          <DottedInput
            label={<span>6. Địa chỉ thường trú:</span>}
            value={data.permanentAddress}
            className="w-full"
            placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành..."
            onChange={(e) => updateField("permanentAddress", e.target.value)}
          />
          <DottedInput
            label={<span>7. Điện thoại liên hệ:</span>}
            value={data.phoneNumber}
            type="tel"
            maxLength={11}
            placeholder="10 chữ số"
            onChange={(e) =>
              handleNumericChange("phoneNumber", e.target.value, 11)
            }
          />

          <div className="mt-2">
            <span>8. Trình độ chuyên môn:</span>
            <div className="flex mt-1">
              <span className="ml-2">
                - Văn bằng, chứng chỉ đã được cấp: (tốt nghiệp trung học phổ
                thông trở lên)
              </span>
            </div>
            <input
              className="w-full border-b border-dotted border-black bg-transparent focus:outline-none mt-1"
              value={data.education.description}
              onChange={(e) =>
                updateField("education", { description: e.target.value })
              }
            />
          </div>
        </div>

        <p className="mt-4">
          Tôi xin đăng ký dự thi sát hạch để được cấp chứng chỉ hành nghề môi
          giới bất động sản.
        </p>
      </div>

      {/* Footer Signature */}
      <div className="flex flex-col items-end mt-12 mb-20 pr-8">
        <div className="text-center w-[200px]">
          <p className="font-bold">Người làm đơn</p>
          <p className="italic text-[12px] leading-tight">
            (Ký và ghi rõ họ tên)
          </p>
          <div className="h-20"></div>
          <input
            className="w-full bg-transparent border-0 border-b border-dotted border-gray-600 focus:outline-none focus:border-b-2 focus:border-black rounded-none px-0.5 text-[15px] font-[500] text-black leading-[1.5] text-center"
            placeholder="Họ tên người làm đơn"
            value={data.fullName}
            readOnly
          />
        </div>
      </div>
    </div>
  );
};
