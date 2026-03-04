import React from "react";

interface TableProps extends React.HTMLAttributes<HTMLTableElement> {
  striped?: boolean;
}

export const PSTable: React.FC<TableProps> = ({
  className = "",
  striped = false,
  ...props
}) => (
  <table
    className={`border-collapse w-full my-2 text-[12px] ${
      striped ? "[&>tbody>tr:nth-child(even)]:bg-[#5a5945]/30" : ""
    } ${className}`}
    {...props}
  />
);

export const PSTableHeader = ({
  className = "",
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement>) => (
  <thead className={className} {...props} />
);

export const PSTableBody = ({
  className = "",
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement>) => (
  <tbody className={className} {...props} />
);

export const PSTableRow = ({
  className = "",
  ...props
}: React.HTMLAttributes<HTMLTableRowElement>) => (
  <tr
    className={`border-b border-dotted border-[#444444] hover:bg-[#5a5945]/40 transition-colors ${className}`}
    {...props}
  />
);

export const PSTableHead = ({
  className = "",
  ...props
}: React.ThHTMLAttributes<HTMLTableCellElement>) => (
  <th
    className={`border-b border-black font-bold px-[5px] py-[4px] text-center first:text-left bg-transparent cursor-pointer text-[#141207] ${className}`}
    {...props}
  />
);

export const PSTableCell = ({
  className = "",
  ...props
}: React.TdHTMLAttributes<HTMLTableCellElement>) => (
  <td
    className={`px-[4px] py-[4px] text-center border-b border-dotted border-[#444444] text-[#141207] first:text-left ${className}`}
    {...props}
  />
);
