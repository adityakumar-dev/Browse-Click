import React from "react";
import ReactDOM from "react-dom/client";;
import "./index.css";

const root = ReactDOM.createRoot(
  document.getElementById("root") as HTMLElement
);

if (!root) throw new Error("Root eleement not found");


root.render(  <React.StrictMode>
    <div className="w-80 h-40 flex items-center justify-center">
      <h1 className="text-2xl font-bold text-center">BrowseClick</h1>
    </div>
  </React.StrictMode>
);