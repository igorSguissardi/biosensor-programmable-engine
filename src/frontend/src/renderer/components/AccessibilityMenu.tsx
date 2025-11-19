import { useState } from 'react';
import {
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Typography,
  Box,
  Switch,
  FormControlLabel,
  RadioGroup,
  Radio,
  Tooltip,
} from '@mui/material';
import AccessibilityNewIcon from '@mui/icons-material/AccessibilityNew';
import ContrastIcon from '@mui/icons-material/Contrast';
import TextFieldsIcon from '@mui/icons-material/TextFields';
import { useAccessibility, FontSize } from '../contexts/AccessibilityContext';

/**
 * COMPONENTE: Menu de Acessibilidade (WCAG 2.1)
 *
 * Menu suspenso com controles de acessibilidade:
 * - Toggle de Alto Contraste (WCAG 1.4.3)
 * - Seletor de Tamanho de Fonte (WCAG 1.4.4)
 *
 * ACESSIBILIDADE:
 * - Ícone descritivo (AccessibilityNewIcon)
 * - Tooltip com descrição
 * - Navegação por teclado (Tab, Enter, Esc)
 * - ARIA labels em todos os controles
 * - Estados visuais claros (checked, selected)
 *
 * POSICIONAMENTO:
 * - Deve ser colocado no header/sidebar da aplicação
 * - Sempre visível e acessível
 */

export default function AccessibilityMenu() {
  const { highContrast, toggleHighContrast, fontSize, setFontSize } = useAccessibility();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleFontSizeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFontSize(event.target.value as FontSize);
  };

  return (
    <>
      <Tooltip title="Opções de Acessibilidade" arrow>
        <IconButton
          onClick={handleClick}
          aria-label="Menu de acessibilidade"
          aria-controls={open ? 'accessibility-menu' : undefined}
          aria-haspopup="true"
          aria-expanded={open ? 'true' : undefined}
          sx={{
            color: highContrast ? '#FFFF00' : '#1A535C',
            '&:hover': {
              backgroundColor: highContrast ? 'rgba(255, 255, 0, 0.1)' : 'rgba(26, 83, 92, 0.08)',
            },
          }}
        >
          <AccessibilityNewIcon />
        </IconButton>
      </Tooltip>

      <Menu
        id="accessibility-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        MenuListProps={{
          'aria-labelledby': 'accessibility-button',
        }}
        PaperProps={{
          sx: {
            minWidth: '280px',
            maxWidth: '320px',
            backgroundColor: highContrast ? '#000' : '#FFF',
            color: highContrast ? '#FFF' : '#000',
            border: highContrast ? '2px solid #FFFF00' : '1px solid #E8E8E8',
          },
        }}
      >
        {/* Header do Menu */}
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography
            variant="h6"
            sx={{
              fontFamily: 'Montserrat, sans-serif',
              fontSize: '16px',
              fontWeight: 600,
              color: highContrast ? '#FFF' : '#1A535C',
            }}
          >
            Acessibilidade
          </Typography>
          <Typography
            variant="caption"
            sx={{
              fontFamily: 'Roboto, sans-serif',
              fontSize: '12px',
              color: highContrast ? '#FFFF00' : '#666',
            }}
          >
            Ajuste a interface às suas necessidades
          </Typography>
        </Box>

        <Divider sx={{ borderColor: highContrast ? '#FFFF00' : '#E8E8E8' }} />

        {/* Toggle de Alto Contraste */}
        <MenuItem
          sx={{
            px: 2,
            py: 1.5,
            '&:hover': {
              backgroundColor: highContrast ? 'rgba(255, 255, 0, 0.2)' : 'rgba(26, 83, 92, 0.08)',
            },
          }}
        >
          <ListItemIcon>
            <ContrastIcon sx={{ color: highContrast ? '#FFFF00' : '#1A535C' }} />
          </ListItemIcon>
          <ListItemText
            primary={
              <Typography
                sx={{
                  fontFamily: 'Roboto, sans-serif',
                  fontSize: '14px',
                  fontWeight: 500,
                  color: highContrast ? '#FFF' : '#1A1A1A',
                }}
              >
                Alto Contraste
              </Typography>
            }
            secondary={
              <Typography
                sx={{
                  fontFamily: 'Roboto, sans-serif',
                  fontSize: '12px',
                  color: highContrast ? '#FFFF00' : '#666',
                }}
              >
                Cores com contraste elevado
              </Typography>
            }
          />
          <Switch
            edge="end"
            checked={highContrast}
            onChange={toggleHighContrast}
            inputProps={{ 'aria-label': 'Ativar modo de alto contraste' }}
            sx={{
              '& .MuiSwitch-switchBase.Mui-checked': {
                color: highContrast ? '#FFFF00' : '#4ECDC4',
              },
              '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                backgroundColor: highContrast ? '#FFFF00' : '#4ECDC4',
              },
            }}
          />
        </MenuItem>

        <Divider sx={{ borderColor: highContrast ? '#FFFF00' : '#E8E8E8' }} />

        {/* Seletor de Tamanho de Fonte */}
        <Box sx={{ px: 2, py: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
            <TextFieldsIcon sx={{ color: highContrast ? '#FFFF00' : '#1A535C', fontSize: '20px' }} />
            <Typography
              sx={{
                fontFamily: 'Roboto, sans-serif',
                fontSize: '14px',
                fontWeight: 500,
                color: highContrast ? '#FFF' : '#1A1A1A',
              }}
            >
              Tamanho do Texto
            </Typography>
          </Box>

          <RadioGroup
            aria-label="Tamanho do texto"
            value={fontSize}
            onChange={handleFontSizeChange}
            sx={{ gap: 0.5 }}
          >
            <FormControlLabel
              value="small"
              control={
                <Radio
                  sx={{
                    color: highContrast ? '#FFFF00' : '#1A535C',
                    '&.Mui-checked': {
                      color: highContrast ? '#FFFF00' : '#4ECDC4',
                    },
                  }}
                />
              }
              label={
                <Typography
                  sx={{
                    fontFamily: 'Roboto, sans-serif',
                    fontSize: '12px',
                    color: highContrast ? '#FFF' : '#1A1A1A',
                  }}
                >
                  Pequeno (87.5%)
                </Typography>
              }
            />
            <FormControlLabel
              value="medium"
              control={
                <Radio
                  sx={{
                    color: highContrast ? '#FFFF00' : '#1A535C',
                    '&.Mui-checked': {
                      color: highContrast ? '#FFFF00' : '#4ECDC4',
                    },
                  }}
                />
              }
              label={
                <Typography
                  sx={{
                    fontFamily: 'Roboto, sans-serif',
                    fontSize: '14px',
                    color: highContrast ? '#FFF' : '#1A1A1A',
                  }}
                >
                  Médio (100%)
                </Typography>
              }
            />
            <FormControlLabel
              value="large"
              control={
                <Radio
                  sx={{
                    color: highContrast ? '#FFFF00' : '#1A535C',
                    '&.Mui-checked': {
                      color: highContrast ? '#FFFF00' : '#4ECDC4',
                    },
                  }}
                />
              }
              label={
                <Typography
                  sx={{
                    fontFamily: 'Roboto, sans-serif',
                    fontSize: '16px',
                    color: highContrast ? '#FFF' : '#1A1A1A',
                  }}
                >
                  Grande (125%)
                </Typography>
              }
            />
          </RadioGroup>
        </Box>

        <Divider sx={{ borderColor: highContrast ? '#FFFF00' : '#E8E8E8' }} />

        {/* Footer com informação */}
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography
            variant="caption"
            sx={{
              fontFamily: 'Roboto, sans-serif',
              fontSize: '11px',
              color: highContrast ? '#FFFF00' : '#999',
              fontStyle: 'italic',
            }}
          >
            ✓ Configurações salvas automaticamente
          </Typography>
        </Box>
      </Menu>
    </>
  );
}
