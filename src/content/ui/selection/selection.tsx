import React, { useEffect, useRef, useState } from "react";
import { HexColorPicker } from "react-colorful";
import { HIGHLIGHT_CONFIG } from "../../../shared/constant";
import { getEffectiveTextColor } from "../../../content/utility/autoColor";
import { getColorHex } from "../../utility/shared/colors";

interface SelectionUIProps {
  top: number;
  left: number;

  onAddToHighlight: (bgColor: string, textColor?: string) => void;
  onBgColorChange?: (bgColor: string, textColor: string) => void;
  onTextColorChange?: (bgColor : string, textColor: string) => void;
  onShowMenu: () => void;
  onClose: () => void;
}
export const SelectionUI: React.FC<SelectionUIProps> = ({
  top,
  left,
  onAddToHighlight,
  onBgColorChange,
  onTextColorChange,
  onShowMenu,
  onClose
}) => {

  // -----------------------------
  // 🔹 Helpers
  // -----------------------------
  const getAutoText = (bg: string) =>
    getEffectiveTextColor({ color: bg, textColor: undefined } as any);

  // -----------------------------
  // 🔹 State
  // -----------------------------
  const defaultBgHex = getColorHex(HIGHLIGHT_CONFIG.DEFAULT_COLOR);

  const [bgColor, setBgColor] = useState<string>(defaultBgHex);
  const [textColor, setTextColor] = useState<string>(
    getAutoText(defaultBgHex)
  );

  const [showPicker, setShowPicker] = useState(false);

  const pickerRef = useRef<HTMLDivElement | null>(null);

  // -----------------------------
  // 🔹 Close picker on outside click
  // -----------------------------
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setShowPicker(false);
      }
    };

    if (showPicker) {
      window.addEventListener("mousedown", handleClick);
    }

    return () => window.removeEventListener("mousedown", handleClick);
  }, [showPicker]);

  // -----------------------------
  // 🎨 Background Color (Preset)
  // -----------------------------
  const handleBgPreset = (color: string) => {
    const hex = getColorHex(color);

    setBgColor(hex);

    const autoText = getAutoText(hex);
    setTextColor(autoText);

    onBgColorChange?.(hex, autoText);
  };

  // -----------------------------
  // 🎨 Background Color (Custom)
  // -----------------------------
  const handleCustomColor = (hex: string) => {
    setBgColor(hex);

    const autoText = getAutoText(hex);
    setTextColor(autoText);

    onBgColorChange?.(hex, autoText);
  };

  // -----------------------------
  // ✏️ Text Color
  // -----------------------------
  const handleTextColor = (color: string) => {
    const hex = getColorHex(color);
    setTextColor(hex);
    onTextColorChange?.(bgColor, hex);
  };

  // -----------------------------
  // 🔹 Save Highlight
  // -----------------------------
  const handleAddHighlight = () => {
    onAddToHighlight(bgColor, textColor);
  };

  // Define inline styles for shadow DOM compatibility
  const styles = {
    container: {
      position: 'absolute' as const,
      top: `${top}px`,
      left: `${left}px`,
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
      padding: '12px',
      maxWidth: '320px',
      zIndex: 999999,
      fontFamily: 'system-ui, -apple-system, sans-serif',
      pointerEvents: 'auto' as const,
    },
    section: {
      marginBottom: '12px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
    },
    label: {
      fontSize: '14px',
      fontWeight: 500,
      color: '#374151',
      minWidth: '20px',
    },
    colorGrid: {
      display: 'flex',
      gap: '6px',
      flex: 1,
      flexWrap: 'wrap' as const,
    },
    colorButton: {
      width: '24px',
      height: '24px',
      borderRadius: '4px',
      border: '1px solid #d1d5db',
      cursor: 'pointer',
      transition: 'all 0.2s',
    },
    pickerButton: {
      width: '24px',
      height: '24px',
      borderRadius: '4px',
      border: '1px solid #d1d5db',
      fontSize: '12px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      backgroundColor: '#f3f4f6',
    },
    pickerContainer: {
      position: 'absolute' as const,
      zIndex: 1000000,
      top: '56px',
      left: '0',
      backgroundColor: 'white',
      padding: '8px',
      borderRadius: '8px',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
    },
    actions: {
      display: 'flex',
      gap: '8px',
      marginTop: '12px',
    },
    highlightButton: {
      flex: 1,
      backgroundColor: '#3b82f6',
      color: 'white',
      border: 'none',
      borderRadius: '4px',
      fontSize: '12px',
      fontWeight: 600,
      padding: '6px 8px',
      cursor: 'pointer',
      transition: 'background-color 0.2s',
    },
    actionButton: {
      backgroundColor: '#d1d5db',
      color: '#1f2937',
      border: 'none',
      borderRadius: '4px',
      fontSize: '12px',
      fontWeight: 600,
      padding: '6px 8px',
      cursor: 'pointer',
      transition: 'background-color 0.2s',
    },
  };

  // -----------------------------
  // UI
  // -----------------------------
  return (
    <div style={styles.container}>

      {/* 🎨 Background Colors */}
      <div style={styles.section}>
        <span style={styles.label}>🎨</span>

        <div style={styles.colorGrid}>
          {HIGHLIGHT_CONFIG.COLORS
            .filter(c => c !== "color-picker")
            .map((color) => {
              const hex = getColorHex(color);
              const isSelected = bgColor === hex;

              return (
                <button
                  key={color}
                  onClick={() => handleBgPreset(color)}
                  style={{
                    ...styles.colorButton,
                    backgroundColor: hex,
                    border: isSelected ? '2px solid #60a5fa' : '1px solid #d1d5db',
                    transform: isSelected ? 'scale(1.1)' : 'scale(1)',
                    boxShadow: isSelected ? '0 0 0 2px white, 0 0 0 4px #60a5fa' : 'none',
                  }}
                  title={color}
                  onMouseEnter={(e) => {
                    if (!isSelected) (e.target as HTMLButtonElement).style.transform = 'scale(1.1)';
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) (e.target as HTMLButtonElement).style.transform = 'scale(1)';
                  }}
                />
              );
            })}

          {/* 🎨 Custom Picker Button */}
          <button
            onClick={() => setShowPicker(!showPicker)}
            style={styles.pickerButton}
            title="Custom color"
          >
            🎨
          </button>
        </div>
      </div>

      {/* 🎨 Picker Popup */}
      {showPicker && (
        <div
          ref={pickerRef}
          style={styles.pickerContainer}
        >
          <HexColorPicker
            color={bgColor}
            onChange={handleCustomColor}
          />
        </div>
      )}

      {/* ✏️ Text Colors */}
      <div style={styles.section}>
        <span style={styles.label}>✏️</span>

        <div style={styles.colorGrid}>
          {HIGHLIGHT_CONFIG.COLORS
            .filter(c => c !== "color-picker")
            .map((color) => {
              const hex = getColorHex(color);
              const isSelected = textColor === hex;

              return (
                <button
                  key={color}
                  onClick={() => handleTextColor(color)}
                  style={{
                    ...styles.colorButton,
                    backgroundColor: hex,
                    border: isSelected ? '2px solid #60a5fa' : '1px solid #d1d5db',
                    transform: isSelected ? 'scale(1.1)' : 'scale(1)',
                    boxShadow: isSelected ? '0 0 0 2px white, 0 0 0 4px #60a5fa' : 'none',
                  }}
                  title={color}
                  onMouseEnter={(e) => {
                    if (!isSelected) (e.target as HTMLButtonElement).style.transform = 'scale(1.1)';
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) (e.target as HTMLButtonElement).style.transform = 'scale(1)';
                  }}
                />
              );
            })}
        </div>
      </div>

      {/* 🔘 Actions */}
      <div style={styles.actions}>
        <button
          onClick={handleAddHighlight}
          style={styles.highlightButton}
          onMouseEnter={(e) => {
            (e.target as HTMLButtonElement).style.backgroundColor = '#2563eb';
          }}
          onMouseLeave={(e) => {
            (e.target as HTMLButtonElement).style.backgroundColor = '#3b82f6';
          }}
        >
          Highlight
        </button>

        <button
          onClick={onShowMenu}
          style={styles.actionButton}
          onMouseEnter={(e) => {
            (e.target as HTMLButtonElement).style.backgroundColor = '#9ca3af';
          }}
          onMouseLeave={(e) => {
            (e.target as HTMLButtonElement).style.backgroundColor = '#d1d5db';
          }}
        >
          ⋯
        </button>

        <button
          onClick={onClose}
          style={styles.actionButton}
          onMouseEnter={(e) => {
            (e.target as HTMLButtonElement).style.backgroundColor = '#9ca3af';
          }}
          onMouseLeave={(e) => {
            (e.target as HTMLButtonElement).style.backgroundColor = '#d1d5db';
          }}
        >
          ✕
        </button>
      </div>
    </div>
  );
};