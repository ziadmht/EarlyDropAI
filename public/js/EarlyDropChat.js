/**
 * EarlyDropChat - Composant IA interactif pour Blade/HTML
 * Utilise Tailwind CSS pour le style et l'API FastAPI pour la logique
 */
class EarlyDropChat extends HTMLElement {
    constructor() {
        super();
        this.isOpen = false;
        this.messages = [];
        this.riskScore = 0; 
        this.riskLevel = 0; 
        // URL de base de votre API FastAPI (à adapter si besoin)
        this.apiBaseUrl = window.location.hostname === 'localhost' ? 'http://localhost:8000' : '';
    }

    connectedCallback() {
        this.riskScore = parseFloat(this.getAttribute('risk-score')) || 0;
        this.riskLevel = parseInt(this.getAttribute('risk-level')) || 0;
        this.render();
    }

    toggleChat() {
        this.isOpen = !this.isOpen;
        const windowChat = this.querySelector('#chat-window');
        const iconChat = this.querySelector('#chat-icon');
        const iconClose = this.querySelector('#close-icon');

        if (this.isOpen) {
            windowChat.classList.remove('hidden');
            setTimeout(() => {
                windowChat.classList.remove('opacity-0', 'translate-y-4', 'scale-95');
                windowChat.classList.add('opacity-100', 'translate-y-0', 'scale-100');
            }, 10);
            iconChat.classList.add('hidden');
            iconClose.classList.remove('hidden');
            if (this.messages.length === 0) this.initGreeting();
        } else {
            windowChat.classList.add('opacity-0', 'translate-y-4', 'scale-95');
            windowChat.classList.remove('opacity-100', 'translate-y-0', 'scale-100');
            setTimeout(() => windowChat.classList.add('hidden'), 300);
            iconChat.classList.remove('hidden');
            iconClose.classList.add('hidden');
        }
    }

    async initGreeting() {
        this.addMessage('bot', "Bonjour ! Je suis ton assistant de réussite EarlyDropAI. 👋");
        
        setTimeout(() => {
            let msg = "";
            if (this.riskLevel === 0) msg = "Tes indicateurs sont excellents ! Comment puis-je t'aider à maintenir cette performance ?";
            else if (this.riskLevel === 1) msg = "Je remarque quelques points de vigilance dans tes récentes données. On regarde comment ajuster le tir ? 🎯";
            else msg = "Ta situation actuelle nécessite une attention particulière. Je suis là pour t'épauler. Par quoi souhaites-tu commencer ? 🤝";
            this.addMessage('bot', msg);
        }, 600);
    }

    async handleAction(type) {
        const userText = type === 'conseil' ? "💡 Donne-moi un conseil" : "🛠️ Donne-moi une solution";
        this.addMessage('user', userText);

        const loadingId = 'load-' + Date.now();
        this.addMessage('bot', '<div class="flex space-x-1"><div class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div><div class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-.15s]"></div><div class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-.3s]"></div></div>', loadingId);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${this.apiBaseUrl}/api/chatbot/ask`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': token ? `Bearer ${token}` : ''
                },
                body: JSON.stringify({ message: type })
            });
            const data = await response.json();
            
            this.removeMessage(loadingId);
            if (data.success || data.message) {
                this.addMessage('bot', data.message);
            } else {
                this.addMessage('bot', "Je n'ai pas pu obtenir de réponse. Vérifie ta connexion.");
            }
        } catch (e) {
            this.removeMessage(loadingId);
            this.addMessage('bot', "Désolé, je rencontre une petite difficulté technique. Réessaye plus tard.");
        }
    }

    addMessage(sender, text, id = null) {
        const container = this.querySelector('#chat-messages');
        const div = document.createElement('div');
        if (id) div.id = id;
        div.className = `flex ${sender === 'user' ? 'justify-end' : 'justify-start'} transition-all duration-300 transform translate-y-2 opacity-0`;
        
        div.innerHTML = `
            <div class="max-w-[85%] p-3 rounded-2xl text-sm shadow-sm ${
                sender === 'user' 
                ? 'bg-indigo-600 text-white rounded-tr-none' 
                : 'bg-white text-gray-700 border border-indigo-50 rounded-tl-none'
            }">
                ${text}
            </div>
        `;
        container.appendChild(div);
        this.messages.push({sender, text});
        
        // Trigger animation
        setTimeout(() => {
            div.classList.remove('translate-y-2', 'opacity-0');
        }, 10);

        container.scrollTop = container.scrollHeight;
    }

    removeMessage(id) {
        const el = this.querySelector(`#${id}`);
        if (el) el.remove();
    }

    render() {
        this.innerHTML = `
            <div class="fixed bottom-6 right-6 z-50 font-sans">
                <!-- Bouton Bulle -->
                <button id="chat-toggle" class="bg-indigo-600 hover:bg-indigo-700 text-white p-4 rounded-full shadow-2xl transition-all duration-300 transform hover:scale-110 relative flex items-center justify-center">
                    <svg id="chat-icon" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                    <svg id="close-icon" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 hidden" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    ${this.riskLevel > 1 ? '<span class="absolute -top-1 -right-1 flex h-4 w-4"><span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span><span class="relative inline-flex rounded-full h-4 w-4 bg-red-500"></span></span>' : ''}
                </button>

                <!-- Fenêtre de Chat -->
                <div id="chat-window" class="hidden opacity-0 translate-y-4 scale-95 fixed bottom-24 right-0 w-80 md:w-96 bg-white rounded-2xl shadow-2xl border border-indigo-50 flex flex-col transition-all duration-300 ease-out origin-bottom-right">
                    <div class="bg-indigo-600 p-4 rounded-t-2xl flex items-center space-x-3 shadow-md">
                        <div class="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-xl backdrop-blur-sm">🤖</div>
                        <div>
                            <h3 class="text-white font-bold text-sm">Assistant EarlyDropAI</h3>
                            <p class="text-indigo-100 text-xs flex items-center"><span class="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>IA Connectée</p>
                        </div>
                    </div>

                    <div id="chat-messages" class="flex-1 p-4 overflow-y-auto space-y-4 min-h-[350px] max-h-[450px] bg-slate-50/50"></div>

                    <div class="p-4 border-t border-indigo-50 space-y-2 bg-white rounded-b-2xl">
                        <button id="btn-conseil" class="w-full py-2.5 px-4 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-sm font-semibold transition-all flex items-center justify-between group">
                            <span>💡 Donne-moi un conseil</span>
                            <span class="text-indigo-300 group-hover:translate-x-1 transition-transform">→</span>
                        </button>
                        <button id="btn-solution" class="w-full py-2.5 px-4 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl text-sm font-semibold transition-all flex items-center justify-between group">
                            <span>🛠️ Donne-moi une solution</span>
                            <span class="text-emerald-300 group-hover:translate-x-1 transition-transform">→</span>
                        </button>
                    </div>
                </div>
            </div>
        `;

        this.querySelector('#chat-toggle').addEventListener('click', () => this.toggleChat());
        this.querySelector('#btn-conseil').addEventListener('click', () => this.handleAction('conseil'));
        this.querySelector('#btn-solution').addEventListener('click', () => this.handleAction('solution'));
    }
}

customElements.define('early-drop-chat', EarlyDropChat);
