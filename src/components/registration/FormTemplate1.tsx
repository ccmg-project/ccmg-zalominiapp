import React from "react";
import { DottedInput } from "./DottedInput";

export const FormTemplate1: React.FC = () => {
  return (
    <div className="flex flex-col text-[14px] sm:text-[15px] leading-relaxed">
      {/* Header */}
      <div className="flex justify-between items-start w-full font-bold mb-6">
        <div className="text-center w-1/3 text-[13px]">
          <p>BỘ XÂY DỰNG</p>
          <p className="border-b border-black pb-1 inline-block">SỞ XÂY DỰNG.......</p>
        </div>
        <div className="text-center w-2/3">
          <p>CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
          <p className="border-b border-black pb-1 inline-block">Độc lập - Tự do - Hạnh phúc</p>
        </div>
      </div>

      {/* Date */}
      <div className="text-right italic mb-8 mr-4 space-x-2">
        <span>.......,</span> <span>ngày</span> <input className="w-8 border-b border-dotted border-black bg-transparent text-center focus:outline-none text-blue-700"/> 
        <span>tháng</span> <input className="w-8 border-b border-dotted border-black bg-transparent text-center focus:outline-none text-blue-700"/> 
        <span>năm</span> <input className="w-12 border-b border-dotted border-black bg-transparent text-center focus:outline-none text-blue-700"/>
      </div>

      {/* Title */}
      <div className="text-center font-bold text-[18px] mb-8">
        <p>ĐƠN ĐĂNG KÝ DỰ THI</p>
        <p>SÁT HẠCH CẤP CHỨNG CHỈ HÀNH NGHỀ MÔI GIỚI BẤT ĐỘNG SẢN</p>
      </div>

      {/* Intro */}
      <div className="flex flex-wrap items-center">
        <span className="font-bold mr-2">Kính gửi:</span>
        <div className="flex flex-col flex-1 pl-4">
          <DottedInput label="- Sở Xây dựng:" placeholder="Nhập tên Sở Xây Dựng (VD: Hà Nội)" className="w-full" />
          <DottedInput label="- Hội đồng thi sát hạch:" placeholder="Nhập tên hội đồng..." className="w-full" />
        </div>
      </div>
      
      {/* Photo and Form body */}
      <div className="flex mt-6 gap-6">
        {/* Photo Box */}
        <div className="w-[120px] shrink-0">
          <div className="w-[100px] h-[130px] border border-black flex items-center justify-center text-gray-500 bg-gray-50 uppercase text-center text-xs p-2">
            Ảnh 4x6<br/>(Chụp trong vòng 6 tháng)
          </div>
        </div>

        {/* Fields */}
        <div className="flex-1 flex flex-col gap-1">
          <span className="mb-2 italic">Sau khi nghiên cứu Điều kiện dự thi sát hạch cấp chứng chỉ hành nghề môi giới bất động sản, tôi tự nguyện đăng ký dự thi. Thông tin cá nhân của tôi gồm:</span>
          
          <DottedInput label="1. Họ và tên:" placeholder="Nhập họ và tên viết hoa" />
          
          <div className="flex gap-4">
            <DottedInput label="2. Ngày sinh:" width="120px" placeholder="dd/mm/yyyy" className="flex-1" />
            <DottedInput label="Nam/Nữ:" width="80px" className="flex-1" />
          </div>
          
          <DottedInput label="3. Quê quán:" placeholder="Ghi theo giấy khai sinh" />
          
          <div className="flex gap-4">
            <DottedInput label="4. CMND/CCCD số:" width="150px" className="flex-2"/>
            <DottedInput label="Ngày cấp:" width="100px" placeholder="dd/mm/yyyy" className="flex-1"/>
          </div>
          <DottedInput label="Nơi cấp:" placeholder="Công an tỉnh/thành phố..." />
          
          <DottedInput label="5. Địa chỉ thường trú:" placeholder="Nhập địa chỉ của bạn" />
          
          <DottedInput label="6. Địa chỉ liên lạc:" placeholder="Nhập địa chỉ hiện tại" />
          <DottedInput label="Điện thoại:" width="200px" />
          
          <DottedInput label="7. Nơi làm việc hiện nay:" placeholder="Tên công ty/đơn vị đang công tác (nếu có)" />
          
          <DottedInput label="8. Trình độ chuyên môn:" placeholder="Đại học / Cao đẳng / Trung cấp..." />

          <p className="mt-4 mb-2">Tôi xin cam đoan những lời khai trên là hoàn toàn đúng sự thật. Nếu sai tôi xin chịu hoàn toàn trách nhiệm trước pháp luật.</p>
        </div>
      </div>

      {/* Footer Signatures */}
      <div className="flex justify-between mt-12 mb-20 px-8">
        <div className="text-center">
          {/* Empty left side */}
        </div>
        <div className="text-center font-bold">
          <p>Người làm đơn</p>
          <p className="font-normal italic text-sm">(Ký và ghi rõ họ tên)</p>
          <div className="h-24"></div>
          <input className="border-0 bg-transparent text-center font-bold text-blue-800 text-[16px] focus:outline-none" placeholder="Nhập họ tên đầy đủ" />
        </div>
      </div>
    </div>
  );
};
