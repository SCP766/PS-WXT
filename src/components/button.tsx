import React from "react";

export const PSButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement>
> = ({ children, className = "", ...props }) => {
  return (
    <button
      {...props}
      className={`
            appearance-none
            box-border
            border border-[#28271f]
            bg-[#434234]
            text-white
            cursor-pointer
            whitespace-nowrap
            font-normal
            m-0
            px-4
            min-h-[34px]
            leading-[34px]
            hover:bg-[#4f4e3f]
            active:bg-[#5a5947]
            transition-colors
            ${className}
            `}
    >
      {children}
    </button>
  );
};
