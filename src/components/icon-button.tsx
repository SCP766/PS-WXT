import React from "react";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconDefinition;
  /** Read out by screen readers and shown as the tooltip. */
  label: string;
}

export const PSIconButton: React.FC<IconButtonProps> = ({
  icon,
  label,
  className = "",
  ...props
}) => (
  <button
    type="button"
    title={label}
    aria-label={label}
    className={`cursor-pointer text-[#96926f] disabled:opacity-30 disabled:cursor-default ${className}`}
    {...props}
  >
    <FontAwesomeIcon icon={icon} />
  </button>
);
