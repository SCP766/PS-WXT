import * as React from "react";

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {}

export const PSSelect = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className = "", children, ...props }, ref) => {
    return (
      <select
        ref={ref}
        className={`
          w-full
          text-[13px]
          px-[10px] py-[8px]
          min-w-[100px]
          bg-[#706e57]
          text-[#141207]
          border border-[#434234]
          focus:outline-none
          focus:ring-1
          focus:ring-[#96926f]
          cursor-pointer
          ${className}
        `}
        {...props}
      >
        {children}
      </select>
    );
  }
);
