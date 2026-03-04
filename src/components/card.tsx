import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  children?: React.ReactNode;
}

export const PSCard: React.FC<CardProps> = ({
  title,
  children,
  className = "",
  ...props
}) => {
  return (
    <div
      {...props}
      className={`relative flex flex-row  bg-[#62624c] rounded-[5px]
                        p-[16px_20px_4px_10px] text-[#141207] ${className}
            `}
    >
      <div className="flex-1">
        {title && (
          <h2 className="font-bold mb-1 text-[13px] font-prison">{title}</h2>
        )}
        <div className="text-[12px] leading-[20px]">{children}</div>
      </div>
    </div>
  );
};
