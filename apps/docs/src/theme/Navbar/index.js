import React, { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Navbar from "@theme-original/Navbar";
import clsx from "clsx";
import { useLocation } from "@docusaurus/router";
import {
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
} from "lucide-react";

// Danh sách các đường dẫn không hiển thị Header
const HIDE_NAVBAR_PATHS = ["/about", "/pwa"];

const LEFT_KEY = "shareme-hide-left-sidebar";
const RIGHT_KEY = "shareme-hide-right-toc";

function readStoredFlag(key) {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

export default function NavbarWrapper(props) {
  const location = useLocation();
  const [portalEl, setPortalEl] = useState(null);
  const [hideLeft, setHideLeft] = useState(false);
  const [hideRight, setHideRight] = useState(false);
  const [hasLeft, setHasLeft] = useState(false);
  const [hasRight, setHasRight] = useState(false);

  const shouldHide = HIDE_NAVBAR_PATHS.some((path) => {
    const currentPath = location.pathname.replace(/\/$/, "");
    return currentPath === path || currentPath.endsWith(path);
  });

  // Đọc trạng thái lưu trong localStorage khi khởi tạo
  useEffect(() => {
    setHideLeft(readStoredFlag(LEFT_KEY));
    setHideRight(readStoredFlag(RIGHT_KEY));
  }, []);

  // Đồng bộ thuộc tính lên <html> để CSS đóng/mở sidebar tức thì
  useEffect(() => {
    const root = document.documentElement;
    if (hideLeft) {
      root.setAttribute("data-hide-left", "true");
    } else {
      root.removeAttribute("data-hide-left");
    }
    try {
      window.localStorage.setItem(LEFT_KEY, hideLeft ? "1" : "0");
    } catch {
      // ignore
    }
  }, [hideLeft]);

  useEffect(() => {
    const root = document.documentElement;
    if (hideRight) {
      root.setAttribute("data-hide-right", "true");
    } else {
      root.removeAttribute("data-hide-right");
    }
    try {
      window.localStorage.setItem(RIGHT_KEY, hideRight ? "1" : "0");
    } catch {
      // ignore
    }
  }, [hideRight]);

  // Ghi đè max-width: 75% !important trong @layer của Docusaurus v4 cho cột bài viết Docs
  useEffect(() => {
    const applyDocColWidth = () => {
      const docCol = document.querySelector(
        "aside.theme-doc-sidebar-container + main .row > .col:first-child",
      );
      if (!docCol) return;
      if (hideRight) {
        docCol.style.setProperty(
          "max-width",
          hideLeft ? "72rem" : "100%",
          "important",
        );
      } else {
        docCol.style.removeProperty("max-width");
      }
    };

    applyDocColWidth();
    const timer = window.setTimeout(applyDocColWidth, 100);
    return () => window.clearTimeout(timer);
  }, [hideLeft, hideRight, location.pathname]);

  // Tạo 1 khe gắn (portal leaf node) cố định ở cuối .navbar__items--right (cạnh nút Dark/Light)
  useEffect(() => {
    if (shouldHide) {
      setPortalEl(null);
      return undefined;
    }
    const rightBar = document.querySelector(".navbar .navbar__items--right");
    if (!rightBar) return undefined;

    let slot = rightBar.querySelector("[data-shareme-layout-toggles]");
    if (!slot) {
      slot = document.createElement("div");
      slot.setAttribute("data-shareme-layout-toggles", "true");
      slot.className = "navbar-layout-toggles";
      rightBar.appendChild(slot);
    }
    setPortalEl(slot);

    return () => {
      if (slot && slot.parentNode === rightBar) {
        rightBar.removeChild(slot);
      }
    };
  }, [shouldHide]);

  // Kiểm tra trang hiện tại có Sidebar trái hoặc Mục lục phải hay không
  useEffect(() => {
    if (shouldHide) {
      setHasLeft(false);
      setHasRight(false);
      return undefined;
    }

    const detectSidebars = () => {
      const leftFound = Boolean(
        document.querySelector(
          "aside.theme-doc-sidebar-container, .row > aside.col.col--3",
        ),
      );
      const rightFound = Boolean(
        document.querySelector(
          ".row > .col.col--3 .table-of-contents, .row > .col.col--2 .table-of-contents",
        ),
      );
      setHasLeft(leftFound);
      setHasRight(rightFound);
    };

    detectSidebars();
    const t1 = window.setTimeout(detectSidebars, 80);
    const t2 = window.setTimeout(detectSidebars, 250);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [location.pathname, shouldHide]);

  const toggleLeft = useCallback(() => setHideLeft((v) => !v), []);
  const toggleRight = useCallback(() => setHideRight((v) => !v), []);

  if (shouldHide) {
    return <div className="navbar hidden" style={{ display: "none" }} />;
  }

  return (
    <>
      <Navbar {...props} className={clsx("navbar-glass", props.className)} />
      {portalEl &&
        (hasLeft || hasRight) &&
        createPortal(
          <div
            className="navbar-layout-toggles__group"
            role="group"
            aria-label="Tùy chỉnh hiển thị thanh bên"
          >
            {hasLeft && (
              <button
                type="button"
                onClick={toggleLeft}
                data-active={!hideLeft ? "true" : "false"}
                title={
                  hideLeft
                    ? "Hiện thanh danh mục bên trái"
                    : "Ẩn thanh danh mục bên trái"
                }
                aria-label={
                  hideLeft
                    ? "Hiện thanh danh mục bên trái"
                    : "Ẩn thanh danh mục bên trái"
                }
                className="navbar-layout-toggle-btn"
              >
                {hideLeft ? (
                  <PanelLeftOpen className="h-4 w-4" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" />
                )}
              </button>
            )}
            {hasRight && (
              <button
                type="button"
                onClick={toggleRight}
                data-active={!hideRight ? "true" : "false"}
                title={
                  hideRight
                    ? "Hiện mục lục bên phải"
                    : "Ẩn mục lục bên phải"
                }
                aria-label={
                  hideRight
                    ? "Hiện mục lục bên phải"
                    : "Ẩn mục lục bên phải"
                }
                className="navbar-layout-toggle-btn"
              >
                {hideRight ? (
                  <PanelRightOpen className="h-4 w-4" />
                ) : (
                  <PanelRightClose className="h-4 w-4" />
                )}
              </button>
            )}
          </div>,
          portalEl,
        )}
    </>
  );
}
