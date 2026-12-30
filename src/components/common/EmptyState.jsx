import React from "react";
import { Activity } from "lucide-react";
import Button from "./Button";

const EmptyState = ({
  icon,
  title = "Nothing here yet",
  description = "",
  actionLabel = "",
  onAction,
}) => {
  return (
    <div className="empty">
      <div>
        <div className="empty-icon" aria-hidden="true">
          {icon || <Activity size={28} strokeWidth={1.8} />}
        </div>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
        {actionLabel && onAction && (
          <Button variant="primary" onClick={onAction}>
            {actionLabel}
          </Button>
        )}
      </div>
    </div>
  );
};

export default EmptyState;
