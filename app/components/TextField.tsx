import React from "react";

interface TextFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  placeholder: string;
}

export const TextField: React.FC<TextFieldProps> = ({ placeholder, ...props }) => {
  return (
    <input
      {...props}
      type={props.type || "text"}
      placeholder={placeholder}
      className="w-full bg-white text-brand-text font-pixel text-base px-6 py-4 rounded-[24px] outline-none placeholder:text-gray-600 border border-transparent focus:border-brand-button/30 shadow-sm"
    />
  );
};