import { GoogleGenerativeAI } from "@google/generative-ai";
import fs from "fs"; // Module pour lire les fichiers

// 1. Ta clé API qui fonctionne
const genAI = new GoogleGenerativeAI("AIzaSyBAdwl_bOfhtKkM5aFiup3-0RmMmBJBF5I");

async function run() {
    try {
        // 2. On choisit le modèle qui a fonctionné (2.0-flash ou 2.5-flash-lite)
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

        // 3. LECTURE DU FICHIER
        // Remplace 'ton_fichier.txt' par le nom du fichier que tu veux que Gemini lise
        const nomFichier = "ton_fichier.txt"; 
        
        if (!fs.existsSync(nomFichier)) {
            console.error(`❌ Erreur : Le fichier ${nomFichier} n'existe pas dans C:\\EarlyDropAI`);
            return;
        }

        const contenuFichier = fs.readFileSync(nomFichier, "utf8");
        console.log(`📖 Lecture du fichier ${nomFichier} réussie...`);

        // 4. LE PROMPT (On envoie le contenu à Gemini)
        const prompt = `Voici le contenu de mon fichier :\n\n${contenuFichier}\n\nPeux-tu me résumer ce que fait ce fichier pour le projet EarlyDropAI ?`;

        console.log("📡 Envoi à Gemini...");
        const result = await model.generateContent(prompt);
        console.log("🤖 Analyse de Gemini :");
        console.log(result.response.text());

    } catch (error) {
        console.error("❌ Erreur :", error.message);
    }
}

run();