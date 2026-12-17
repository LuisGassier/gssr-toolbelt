import "./style.css";
import { initUI } from "./ui.js";
import { initJourney } from "./journey.js";

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) document.documentElement.classList.add("smooth");
initUI();
initJourney();
window.__ready = true;
