import React from "react";

interface PSDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}

interface PSDialogContentProps {
  children: React.ReactNode;
  className?: string;
}

interface PSDialogHeaderProps {
  children: React.ReactNode;
  className?: string;
}

interface PSDialogFooterProps {
  children: React.ReactNode;
  className?: string;
}

interface PSDialogTitleProps {
  children: React.ReactNode;
  className?: string;
}

interface PSDialogDescriptionProps {
  children: React.ReactNode;
  className?: string;
}

export const PSDialog: React.FC<PSDialogProps> = ({
  open,
  onOpenChange,
  children,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      onClick={() => onOpenChange(false)}
    >
      <div className="fixed inset-0 bg-black/80" />
      <div className="relative z-50" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
};

export const PSDialogContent: React.FC<PSDialogContentProps> = ({
  children,
  className = "",
}) => <div className={`bg-[#706e57] p-4 ${className}`}>{children}</div>;

export const PSDialogHeader: React.FC<PSDialogHeaderProps> = ({
  children,
  className = "",
}) => {
  return (
    <div className={`flex flex-col space-y-1.5 ${className}`}>{children}</div>
  );
};

export const PSDialogFooter: React.FC<PSDialogFooterProps> = ({
  children,
  className = "",
}) => {
  return (
    <div className={`flex justify-end space-x-2 ${className}`}>{children}</div>
  );
};

export const PSDialogTitle: React.FC<PSDialogTitleProps> = ({
  children,
  className = "",
}) => {
  return <h2 className={`text-lg font-semibold ${className}`}>{children}</h2>;
};

export const PSDialogDescription: React.FC<PSDialogDescriptionProps> = ({
  children,
  className = "",
}) => {
  return <p className={`text-sm text-[#141207] ${className}`}>{children}</p>;
};
