import { useNavigate, useLocation } from "react-router-dom";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Box from "@mui/material/Box";
import AccessibilityMenu from "./AccessibilityMenu";

interface SidebarProps {
  open?: boolean;
  onClose?: () => void;
  variant?: "permanent" | "temporary";
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

const navigationItems = [
  {
    label: "Tela inicial",
    path: "/dashboard",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path
          d="M15 21V13C15 12.7348 14.8946 12.4804 14.7071 12.2929C14.5196 12.1054 14.2652 12 14 12H10C9.73478 12 9.48043 12.1054 9.29289 12.2929C9.10536 12.4804 9 12.7348 9 13V21"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M3 9.99999C2.99993 9.70906 3.06333 9.42161 3.18579 9.15771C3.30824 8.8938 3.4868 8.65979 3.709 8.47199L10.709 2.47199C11.07 2.1669 11.5274 1.99951 12 1.99951C12.4726 1.99951 12.93 2.1669 13.291 2.47199L20.291 8.47199C20.5132 8.65979 20.6918 8.8938 20.8142 9.15771C20.9367 9.42161 21.0001 9.70906 21 9.99999V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V9.99999Z"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    label: "Pacientes",
    path: "/pacientes",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path
          d="M12 6C12.5523 6 13 5.55228 13 5C13 4.44772 12.5523 4 12 4C11.4477 4 11 4.44772 11 5C11 5.55228 11.4477 6 12 6Z"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M9 20L12 14L15 20"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M6 8L12 10L18 8"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 10V14"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    label: "Agenda",
    path: "/agenda",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path
          d="M11 14H12V18"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M16 2V6"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M3 10H21"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M8 2V6"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M19 4H5C3.89543 4 3 4.89543 3 6V20C3 21.1046 3.89543 22 5 22H19C20.1046 22 21 21.1046 21 20V6C21 4.89543 20.1046 4 19 4Z"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    label: "Sessões",
    path: "/sessoes",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path
          d="M13.4 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V12.6"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M2 6H6"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M2 10H6"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M2 14H6"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M2 18H6"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M21.378 5.62603C21.7764 5.22767 22.0001 4.68739 22.0001 4.12403C22.0001 3.56067 21.7764 3.02038 21.378 2.62203C20.9796 2.22367 20.4394 1.99988 19.876 1.99988C19.3126 1.99988 18.7724 2.22367 18.374 2.62203L13.364 7.63403C13.1262 7.87165 12.9522 8.16536 12.858 8.48803L12.021 11.358C11.9959 11.4441 11.9944 11.5353 12.0166 11.6221C12.0389 11.7089 12.0841 11.7882 12.1474 11.8516C12.2108 11.915 12.2901 11.9601 12.3769 11.9824C12.4637 12.0046 12.555 12.0031 12.641 11.978L15.511 11.141C15.8337 11.0468 16.1274 10.8728 16.365 10.635L21.378 5.62603Z"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    label: "Minigames",
    path: "/minigames",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <rect
          x="2"
          y="8"
          width="20"
          height="12"
          rx="3"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M8 12V16M6 14H10"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="16" cy="14" r="1" fill="#1A535C" />
        <circle cx="19" cy="12" r="1" fill="#1A535C" />
        <path
          d="M8 6H16"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    label: "Configurações da Luva",
    path: "/configuracoes-luva",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path
          d="M12 17V21"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M14.305 7.52995L15.228 7.14795"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M15.228 4.85199L14.305 4.46899"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M16.852 3.22796L16.469 2.30396"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M16.852 8.77197L16.469 9.69497"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M19.148 3.22796L19.531 2.30396"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M19.53 9.69597L19.148 8.77197"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M20.772 4.85199L21.696 4.46899"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M20.772 7.14795L21.696 7.53095"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M22 13V15C22 15.5304 21.7893 16.0391 21.4142 16.4142C21.0391 16.7893 20.5304 17 20 17H4C3.46957 17 2.96086 16.7893 2.58579 16.4142C2.21071 16.0391 2 15.5304 2 15V5C2 4.46957 2.21071 3.96086 2.58579 3.58579C2.96086 3.21071 3.46957 3 4 3H11"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M8 21H16"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M18 9C19.6569 9 21 7.65685 21 6C21 4.34315 19.6569 3 18 3C16.3431 3 15 4.34315 15 6C15 7.65685 16.3431 9 18 9Z"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    label: "Código Runner",
    path: "/code",
    icon: (
      <svg
        width="24px"
        height="24px"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M17 7.82959L18.6965 9.35641C20.239 10.7447 21.0103 11.4389 21.0103 12.3296C21.0103 13.2203 20.239 13.9145 18.6965 15.3028L17 16.8296"
          stroke="#1A535C"
          stroke-width="2"
          stroke-linecap="round"
        />
        <path
          d="M13.9868 5L12.9934 8.70743M11.8432 13L10.0132 19.8297"
          stroke="#1A535C"
          stroke-width="2"
          stroke-linecap="round"
        />
        <path
          d="M7.00005 7.82959L5.30358 9.35641C3.76102 10.7447 2.98975 11.4389 2.98975 12.3296C2.98975 13.2203 3.76102 13.9145 5.30358 15.3028L7.00005 16.8296"
          stroke="#1A535C"
          stroke-width="2"
          stroke-linecap="round"
        />
      </svg>
    ),
  },
  {
    label: "Perfil",
    path: "/perfil",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path
          d="M19 21V19C19 17.9391 18.5786 16.9217 17.8284 16.1716C17.0783 15.4214 16.0609 15 15 15H9C7.93913 15 6.92172 15.4214 6.17157 16.1716C5.42143 16.9217 5 17.9391 5 19V21"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 11C14.2091 11 16 9.20914 16 7C16 4.79086 14.2091 3 12 3C9.79086 3 8 4.79086 8 7C8 9.20914 9.79086 11 12 11Z"
          stroke="#1A535C"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
];

const logoutIcon = (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path
      d="M16 17L21 12L16 7"
      stroke="#1A535C"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M21 12H9"
      stroke="#1A535C"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H9"
      stroke="#1A535C"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default function Sidebar({
  open = true,
  onClose,
  variant = "permanent",
  collapsed = false,
  onToggleCollapse,
}: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavigation = (path: string) => {
    navigate(path);
    if (onClose) onClose();
  };

  const handleLogout = () => {
    navigate("/");
    if (onClose) onClose();
  };

  const sidebarWidth = collapsed ? 80 : 278;

  const drawerContent = (
    <Box
      sx={{
        width: "100%",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#FFF",
      }}
    >
      {/* Logo Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          // borderBottom: "1px solid #A0A0A0",
          padding: "10px",
          minHeight: "120px",
          flexShrink: 0,
        }}
      >
        {!collapsed && (
          <img
            src="https://api.builder.io/api/v1/image/assets/TEMP/d8278c9a1b48349c536e0442890693a5fbd7832d?width=555"
            alt="Rehab Sense"
            style={{ width: "100%", height: "auto" }}
          />
        )}
      </Box>

      {/* Menu de Acessibilidade - Fixo no topo */}
      <Box
        sx={{
          padding: "10px",
          borderBottom: "1px solid #E8E8E8",
          display: "flex",
          justifyContent: collapsed ? "center" : "flex-end",
          alignItems: "center",
        }}
      >
        <AccessibilityMenu />
      </Box>

      {/* Navigation Items */}
      <Box sx={{ flex: 1, padding: "10px", overflowY: "auto", minHeight: 0 }}>
        <List disablePadding>
          {navigationItems.map((item) => (
            <ListItem key={item.path} disablePadding>
              <ListItemButton
                onClick={() => handleNavigation(item.path)}
                selected={
                  location.pathname === item.path ||
                  location.pathname.startsWith(`${item.path}/`)
                }
                sx={{
                  padding: "10px",
                  gap: "10px",
                  borderRadius: "4px",
                  justifyContent: collapsed ? "center" : "flex-start",
                  "&:hover": {
                    backgroundColor: "rgba(26, 83, 92, 0.08)",
                  },
                  "&.Mui-selected": {
                    backgroundColor: "rgba(26, 83, 92, 0.12)",
                    "&:hover": {
                      backgroundColor: "rgba(26, 83, 92, 0.16)",
                    },
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: "24px" }}>
                  {item.icon}
                </ListItemIcon>
                {!collapsed && (
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{
                      fontFamily: "Montserrat, sans-serif",
                      fontSize: "16px",
                      fontWeight: 500,
                      color: "#1A535C",
                    }}
                  />
                )}
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Box>

      {/* Logout Button - Fixed at bottom */}
      <Box
        sx={{
          padding: "10px",
          flexShrink: 0,
          borderTop: "1px solid #A0A0A0",
        }}
      >
        <ListItemButton
          onClick={handleLogout}
          sx={{
            padding: "10px",
            gap: "10px",
            justifyContent: collapsed ? "center" : "flex-start",
            borderRadius: "4px",
            "&:hover": {
              backgroundColor: "rgba(26, 83, 92, 0.08)",
            },
          }}
        >
          <ListItemIcon sx={{ minWidth: "24px" }}>{logoutIcon}</ListItemIcon>
          {!collapsed && (
            <ListItemText
              primary="Sair da plataforma"
              primaryTypographyProps={{
                fontFamily: "Montserrat, sans-serif",
                fontSize: "16px",
                fontWeight: 500,
                color: "#1A535C",
              }}
            />
          )}
        </ListItemButton>
      </Box>
    </Box>
  );

  if (variant === "temporary") {
    return (
      <Drawer
        open={open}
        onClose={onClose}
        variant="temporary"
        sx={{
          "& .MuiDrawer-paper": {
            borderRight: "1px solid #A0A0A0",
          },
        }}
      >
        {drawerContent}
      </Drawer>
    );
  }

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: sidebarWidth,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: sidebarWidth,
          boxSizing: "border-box",
          borderRight: "1px solid #A0A0A0",
          transition: "width 0.3s ease",
          overflowX: "hidden",
          position: "relative",
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
}
