import React from "react";

export const PSHeaderBar: React.FC<
  React.HTMLAttributes<HTMLHeadingElement>
> = ({ children, className = "", ...props }) => {
  return (
    <h1
      {...props}
      style={{ fontFamily: "Tahoma, Helvetica, sans-serif" }}
      className={`
        tahoma
        flex flex-row 
        justify-start 
        items-center
        w-full
        box-border
        bg-[#434234]
        text-[#96926f]
        font-bold
        h-[27px]
        px-[15px]
        pt-[6px]
        pb-[4px]
        text-[12px]
        ${className}
      `}
    >
      {children}
    </h1>
  );
};
