import React from "react";
import { Button } from "zmp-ui";

interface CustomButtonProps {
  onClick?: () => void;
  className?: string;
  label: string;
  icon?: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  iconPosition?: "start" | "end";
  children?: React.ReactNode;
  style?: React.CSSProperties;
}

const CustomButton: React.FC<CustomButtonProps> = ({
  label,
  icon,
  onClick,
  className,
  loading = false,
  disabled = false,
  iconPosition = "end",
  children,
  style,
  ...props
}) => {
  return (
    <Button
      fullWidth
      style={style}
      className={`w-full max-h-[62px] rounded-full bg-[#C8D9E6] text-[#202244] shadow-none 
                  hover:brightness-95 active:bg-[#C8D9E6] active:scale-[0.98] transition-all duration-200 
                  flex items-center justify-center font-lexend ${className}`}
      onClick={onClick}
      disabled={loading || disabled}
      {...props}
    >
      {!loading && icon && iconPosition === "start" && icon}
      {children ? (
        children
      ) : (
        <span className="font-bold text-base">{loading ? "..." : label}</span>
      )}
      {!loading && icon && iconPosition === "end" && icon}
    </Button>
  );
};

export default CustomButton;
