import React from "react";
import ReactDom from "react-dom/client";
import { Provider } from "react-redux";
import App from "./App";
import { store } from "./store";
import "../src/style.css";

ReactDom.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
);
