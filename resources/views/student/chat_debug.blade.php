<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Debug Chat - EarlyDropAI</title>
    <!-- Tailwind CSS via CDN pour le test -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Import de notre composant -->
    <script src="/js/EarlyDropChat.js"></script>
</head>
<body class="bg-gray-100 min-h-screen flex flex-col items-center justify-center">

    <div class="max-w-2xl w-full p-8 bg-white rounded-3xl shadow-xl text-center">
        <h1 class="text-3xl font-bold text-indigo-700 mb-4">Interface de Test Chatbot</h1>
        <p class="text-gray-600 mb-8">
            Le composant est chargé en bas à droite. <br>
            Simulation : <span class="font-mono bg-red-100 text-red-700 px-2 py-1 rounded">Risk Score: 0.85 | Level: 2 (Critical)</span>
        </p>
        
        <div class="space-y-4 text-left border-t pt-6">
            <h2 class="font-semibold">Instructions de test :</h2>
            <ul class="list-disc list-inside text-sm text-gray-500 space-y-2">
                <li>Clique sur la bulle de chat indigo.</li>
                <li>Vérifie que le message d'accueil est adapté au niveau "Critique".</li>
                <li>Teste les boutons <b>Conseil</b> et <b>Solution</b> (nécessite le backend FastAPI lancé).</li>
                <li>Assure-toi qu'un <code>token</code> est présent dans le <code>localStorage</code> si ton API est protégée.</li>
            </ul>
        </div>
    </div>

    <!-- Notre composant IA-Driven -->
    <early-drop-chat risk-score="0.85" risk-level="2"></early-drop-chat>

</body>
</html>
