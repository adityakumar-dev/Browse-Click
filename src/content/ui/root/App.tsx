import React, { useEffect, useState } from "react";
import { SelectionUI } from "../selection";

import { getSelectionData, saveHighlight } from "../../highlight";
import { applyHighlight } from "../../highlight";
import { applyHighlightFromSelection } from "../../utility/highlightEngine";

export default function App() {
  const [selection, setSelection] = useState<any>(null);
  const [panelData, setPanelData] = useState<any>(null);

  // -----------------------------
  // Events
  // -----------------------------
  useEffect(() => {
    console.log("[BrowseClick] App mounted");
  }, []);

  useEffect(() => {
    const handleSelection = () => {
      const data = getSelectionData();
      if (!data) {
        console.log("❌ No selection data");
        return;
      }

      const range = window.getSelection()?.getRangeAt(0);
      const rect = range?.getBoundingClientRect();

      if (!rect) {
        console.log("❌ No rect found");
        return;
      }

      console.log("✅ Selection detected:", { text: data.text, top: rect.top, left: rect.left });

      setSelection({
        ...data,
        top: rect.top + window.scrollY - 50,
        left: rect.left + window.scrollX
      });
    };

    document.addEventListener("mouseup", handleSelection);

    return () => {
      document.removeEventListener("mouseup", handleSelection);
    };
  }, []);

  useEffect(() => {
  const handleOpenPanel = (e: any) => {
    const data = e.detail;

    setPanelData(data);
    setSelection(null); // close selection UI
  };

  window.addEventListener("OPEN_PANEL", handleOpenPanel);

  return () => {
    window.removeEventListener("OPEN_PANEL", handleOpenPanel);
  };
}, []);

  // -----------------------------
  // Actions from SelectionUI
  // -----------------------------
  const handleAddHighlight = async (bgColor: string, textColor?: string) => {
    if (!selection) return;

    const highlight = await saveHighlight(selection, bgColor, textColor);

    if (highlight) {
      applyHighlight(highlight);
    }

    setSelection(null); // close UI
  };

  const handleClose = () => {
    setSelection(null);
  };

  const handleShowMenu = () => {
    setPanelData(selection);
    setSelection(null);
  };

  return (
    <>
      {/* 🟡 Selection */}
      {selection && (
  <SelectionUI
    top={selection.top}
    left={selection.left}
    onAddToHighlight={handleAddHighlight}
    onBgColorChange={applyHighlightFromSelection}
    onTextColorChange={applyHighlightFromSelection}
    onShowMenu={handleShowMenu}
    onClose={handleClose}
  />
)}

      {/* 🟣 Panel */}
      {/* {panelData && <Panel data={panelData} />} */}

      {/* 🔵 FAB */}
      {/* <Fab /> */}
    </>
  );
} 