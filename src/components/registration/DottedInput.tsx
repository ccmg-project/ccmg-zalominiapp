import React, { InputHTMLAttributes, ReactNode } from "react";

interface DottedInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string | ReactNode;
  width?: string;
}

export const DottedInput: React.FC<DottedInputProps> = ({
  label,
  width = "100%",
  className = "",
  style,
  ...props
}) => {
  return (
    <div className={`inline-flex items-baseline mb-2 max-w-full ${className}`}>
      {label && (
        <span className="whitespace-nowrap font-medium text-[14px] text-gray-800 leading-[1.8] mr-1 shrink-0">
          {label}
        </span>
      )}
      <input
        type="text"
        className="flex-1 bg-transparent border-0 border-b border-dotted border-gray-600 focus:outline-none focus:border-b-2 focus:border-black rounded-none px-0.5 text-[15px] font-[500] text-black leading-[1.5]"
        style={{ width, ...style }}
        {...props}
      />
    </div>
  );
};
