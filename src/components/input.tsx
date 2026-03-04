import * as React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const PSInput = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = "", ...props }, ref) => {
    return (
      <input
        ref={ref}
        type="text"
        className={`
          w-full
          text-[13px]
          px-[10px] py-[8px]
          min-w-[100px]
          bg-white
          text-[#141207]
          border border-[#434234]
          focus:outline-none
          focus:ring-1
          focus:ring-[#96926f]
          placeholder:text-[#96926f]
          ${className}
        `}
        {...props}
      />
    );
  }
);
