import React, { useEffect } from "react";
import SidebarFooter from "./SidebarFooter";
import SidebarHeader from "./SidebarHeader";
import SidebarNavigation from "./SidebarNavigation";

const MobileSidebarDrawer = ({
  isOpen,
  onClose,
  groups,
  expandedGroups,
  onToggleExpand,
  onAction,
  user,
  onOpenProfile,
}) => {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <div
      className={`sb-drawer-root ${isOpen ? "open" : ""}`.trim()}
      aria-hidden={!isOpen}
    >
      <div
        className="sb-drawer-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className="sb-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation menu"
      >
        <SidebarHeader isMobileDrawer onCloseMobile={onClose} />
        <SidebarNavigation
          groups={groups}
          collapsed={false}
          expandedGroups={expandedGroups}
          openPopoverId={null}
          onToggleExpand={onToggleExpand}
          onTogglePopover={() => {}}
          onClosePopover={() => {}}
          onAction={onAction}
          onNavigate={onClose}
        />
        <SidebarFooter
          user={user}
          collapsed={false}
          isMobileDrawer
          onOpenProfile={() => {
            onClose();
            onOpenProfile();
          }}
        />
      </aside>
    </div>
  );
};

export default MobileSidebarDrawer;
