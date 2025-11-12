import { useState } from "react";
import { Outlet } from "react-router-dom";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import Sidebar from "./Sidebar";

export default function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleToggleCollapse = () => {
    setCollapsed(!collapsed);
  };

  const sidebarWidth = collapsed ? 80 : 278;

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      {/* Mobile Menu Button */}
      {isMobile && (
        <IconButton
          color="inherit"
          aria-label="open drawer"
          edge="start"
          onClick={handleDrawerToggle}
          sx={{
            position: "fixed",
            top: 16,
            left: 16,
            zIndex: 1300,
            backgroundColor: "#1A535C",
            color: "#FFF",
            "&:hover": {
              backgroundColor: "#215761",
            },
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path
              d="M3 12H21"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M3 6H21"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M3 18H21"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </IconButton>
      )}

      {/* Sidebar */}
      {isMobile ? (
        <Sidebar variant="temporary" open={mobileOpen} onClose={handleDrawerToggle} />
      ) : (
        <Box sx={{ position: "fixed", left: 0, top: 0, height: "100vh", zIndex: 1200 }}>
          <Sidebar
            variant="permanent"
            collapsed={collapsed}
          />
        </Box>
      )}

      {/* Desktop Toggle Button - positioned outside Drawer */}
      {!isMobile && (
        <IconButton
          onClick={handleToggleCollapse}
          sx={{
            position: "fixed",
            left: sidebarWidth - 16,
            top: "50%",
            transform: "translateY(-50%)",
            width: 36,
            height: 36,
            backgroundColor: "#1A535C",
            color: "#FFF",
            borderRadius: "50%",
            zIndex: 1201,
            border: "3px solid #FFF",
            boxShadow: "0 2px 12px rgba(0, 0, 0, 0.2)",
            transition: "left 0.3s ease, transform 0.2s ease",
            "&:hover": {
              backgroundColor: "#215761",
              boxShadow: "0 4px 16px rgba(0, 0, 0, 0.3)",
              transform: "translateY(-50%) scale(1.05)",
            },
          }}
        >
          <svg width="16" height="16" viewBox="0 0 32 32" fill="none">
            <path
              d={collapsed ? "M12 8L20 16L12 24" : "M20 24L12 16L20 8"}
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </IconButton>
      )}

      {/* Main Content - com margin-left para não sobrepor a sidebar fixa */}
      <Box
        component="main"
        id="main-content" // ID para SkipLink (WCAG 2.1)
        tabIndex={-1} // Permite focar programaticamente
        sx={{
          flexGrow: 1,
          backgroundColor: "#F5F5F5",
          minHeight: "100vh",
          overflow: "auto",
          width: "100%",
          marginLeft: { xs: 0, md: `${sidebarWidth}px` },
          paddingTop: { xs: isMobile ? "60px" : "0", md: "0" },
          transition: "margin-left 0.3s ease",
          outline: "none", // Remove outline visual ao focar via SkipLink
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}
  