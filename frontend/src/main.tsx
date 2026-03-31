import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// DIAGNOSTIC IMMEDIAT
const diag = document.createElement('div');
diag.innerHTML = '<h1 style="color: red; padding: 20px; background: yellow; position: fixed; top: 0; left: 0; z-index: 9999;">JS OK - Chargement de l\'App...</h1>';
document.body.appendChild(diag);
console.log("DIAGNOSTIC: JS EXECUTÉ");

const rootElement = document.getElementById("root");
if (!rootElement) {
  diag.innerHTML = '<h1 style="color: white; background: red;">ERREUR: DIV #ROOT NON TROUVÉE</h1>';
} else {
  try {
    createRoot(rootElement).render(<App />);
    // On cache le diagnostic après 2 secondes si l'app charge
    setTimeout(() => { diag.style.display = 'none'; }, 2000);
  } catch (e) {
    diag.innerHTML = '<h1 style="color: white; background: red;">ERREUR DE RENDU REACT: ' + e.message + '</h1>';
  }
}
