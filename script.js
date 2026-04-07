/* script.js */
document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatWindow = document.getElementById('chat-window');
    
    const API_BASE_URL = 'https://pasal.id/api/v1';
    const ASSET_PATH = 'PBJ.png';

    function appendMessage(role, content, isHtml = false) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${role}-message`;
        
        const avatar = document.createElement('div');
        avatar.className = 'avatar';
        
        if (role === 'bot') {
            const img = document.createElement('img');
            img.src = ASSET_PATH;
            img.alt = 'AI';
            avatar.appendChild(img);
        } else {
            avatar.textContent = 'Me';
        }

        const bubble = document.createElement('div');
        bubble.className = 'message-bubble';
        
        if (isHtml) {
            bubble.innerHTML = content;
        } else {
            bubble.textContent = content;
        }

        messageDiv.appendChild(avatar);
        messageDiv.appendChild(bubble);
        chatWindow.appendChild(messageDiv);
        
        chatWindow.scrollTop = chatWindow.scrollHeight;
        return messageDiv;
    }

    function showTypingIndicator() {
        const indicator = document.createElement('div');
        indicator.className = 'message bot-message typing-indicator';
        indicator.innerHTML = `
            <div class="avatar"><img src="${ASSET_PATH}" alt="AI"></div>
            <div class="message-bubble">
                <div class="typing">
                    <div class="dot"></div>
                    <div class="dot"></div>
                    <div class="dot"></div>
                </div>
            </div>
        `;
        chatWindow.appendChild(indicator);
        chatWindow.scrollTop = chatWindow.scrollHeight;
        return indicator;
    }

    async function searchLaws(query) {
        const typingElement = showTypingIndicator();
        
        try {
            // Updated fetch with proper parameters
            const response = await fetch(`${API_BASE_URL}/search?q=${encodeURIComponent(query)}&limit=3`);
            
            if (!response.ok) throw new Error('Failed to fetch data');

            const data = await response.json();
            typingElement.remove();

            if (data.results && data.results.length > 0) {
                let htmlResponse = `Ditemukan ${data.total} hasil untuk "<strong>${query}</strong>":<br>`;
                
                data.results.forEach(res => {
                    htmlResponse += `
                        <div class="result-card">
                            <div class="result-header">
                                <span>${res.work.type} NO. ${res.work.number} TAHUN ${res.work.year}</span>
                                <span style="color: ${res.work.status === 'berlaku' ? '#2e7d32' : '#d32f2f'}">
                                    ● ${res.work.status.toUpperCase()}
                                </span>
                            </div>
                            <span class="result-title">${res.work.title}</span>
                            <p class="result-snippet">"${res.snippet}"</p>
                        </div>
                    `;
                });
                
                appendMessage('bot', htmlResponse, true);
            } else {
                appendMessage('bot', `Maaf, saya tidak dapat menemukan peraturan terkait "${query}".`);
            }

        } catch (error) {
            typingElement.remove();
            appendMessage('bot', `Terjadi kesalahan: ${error.message}. Pastikan koneksi aman atau periksa CORS.`);
        }
    }

    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const query = userInput.value.trim();
        if (!query) return;

        appendMessage('user', query);
        userInput.value = '';
        searchLaws(query);
    });
});
