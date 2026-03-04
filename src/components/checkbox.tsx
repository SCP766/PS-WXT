import React from "react";

export const PSCheckbox: React.FC<
  React.InputHTMLAttributes<HTMLInputElement>
> = ({ className = "", ...props }) => {
  return (
    <input
      type="checkbox"
      {...props}
      className={`
        w-[14px] h-[14px]
        border border-[#28271f]
        bg-[#434234]
        accent-[#96926f]
        cursor-pointer
        align-middle
        m-[3px_3px_3px_4px]
        transition
        duration-100
        ${className}
      `}
    />
  );
};
