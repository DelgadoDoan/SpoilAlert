import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({ children, ...props }) => {
  return (
    <button
      {...props}
      className="w-full bg-brand-button hover:bg-brand-buttonHover text-white font-pixel text-xl py-4 px-6 rounded-[24px] shadow-sm transition-colors duration-200"
    >
      {children}
    </button>
  );
};