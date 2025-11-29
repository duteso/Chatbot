document.addEventListener("DOMContentLoaded", () => {
    const chatBox = document.getElementById('chat-box');
    const userInput = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-btn');

    const apiEndpoint = 'http://localhost:3000/chat';

    function addMessage(text, sender) {
        const messageElement = document.createElement('div');
        messageElement.classList.add('message', sender);
        messageElement.innerText = text;
        chatBox.appendChild(messageElement);
        chatBox.scrollTop = chatBox.scrollHeight;
    }

    async function askBot() {
        const question = userInput.value.trim();
        if (question === '') return;

        addMessage(question, 'user');
        userInput.value = '';

        const loadingMessage = document.createElement('div');
        loadingMessage.classList.add('message', 'bot', 'loading');
        loadingMessage.innerText = 'Đang suy nghĩ...';
        chatBox.appendChild(loadingMessage);
        chatBox.scrollTop = chatBox.scrollHeight;

        try {
            const response = await fetch(apiEndpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ question: question }),
            });

            chatBox.removeChild(loadingMessage);

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Lỗi mạng hoặc server.');
            }

            const data = await response.json();
            addMessage(data.answer, 'bot');

        } catch (error) {
            console.error("Lỗi:", error);

            addMessage(`Xin lỗi: ${error.message}`, 'bot');
        }
    }

    sendBtn.addEventListener('click', askBot);
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            askBot();
        }
    });
});