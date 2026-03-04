import * as React from "react";

interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

export const PSTextarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className = "", ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={`
          w-full
          text-[13px]
          px-[10px] py-[8px]
          min-h-[80px]
          bg-[#706e57]
          text-[#141207]
          border border-[#434234]
          focus:outline-none
          focus:ring-1
          focus:ring-[#96926f]
          placeholder:text-[#96926f]
          resize-none
          ${className}
        `}
        {...props}
      />
    );
  }
);
