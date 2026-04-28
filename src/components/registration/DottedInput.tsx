import React, { InputHTMLAttributes } from "react";

interface DottedInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  width?: string;
}

export const DottedInput: React.FC<DottedInputProps> = ({
  label,
  width = "100%",
  className = "",
  ...props
}) => {
  return (
    <div className={`inline-flex items-end mb-2 max-w-full ${className}`}>
      {label && (
        <span className="whitespace-nowrap font-medium text-[14px] text-gray-800 leading-[1.8] mr-2 shrink-0">
          {label}
        </span>
      )}
      <input
        type="text"
        className="flex-1 bg-transparent border-0 border-b border-dotted border-gray-600 focus:outline-none focus:border-b-2 focus:border-blue-500 rounded-none px-1 text-[15px] font-[500] text-blue-800 leading-[1.5]"
        style={{ width, minWidth: "100px" }}
        {...props}
      />
    </div>
  );
};
