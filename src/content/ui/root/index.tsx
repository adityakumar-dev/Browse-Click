import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

let root: any = null;

export const mountUIRoot = () => {
  // Avoid mounting multiple times
  if (root || document.getElementById("browseclick-root")) {
    console.log("[BrowseClick] mountUIRoot: already mounted");
    return;
  }

  console.log("[BrowseClick] mountUIRoot: creating root");

  const container = document.createElement("div");
  container.id = "browseclick-root";
  container.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 2147483647;
  `;

  // 🔥 Shadow DOM (safe)
  const shadow = container.attachShadow({ mode: "open" });

  // Add base styles to shadow DOM
  const style = document.createElement("style");
  style.textContent = `
    :host {
      all: initial;
    }
    
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    div {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }
  `;
  shadow.appendChild(style);

  const mountPoint = document.createElement("div");
  mountPoint.id = "browseclick-app";
  mountPoint.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  `;
  shadow.appendChild(mountPoint);

  document.body.appendChild(container);

  root = createRoot(mountPoint);
  root.render(<App />);
};