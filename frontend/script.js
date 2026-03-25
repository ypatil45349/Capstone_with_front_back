document.addEventListener('DOMContentLoaded', () => {
    // API Configuration
    const API_BASE_URL = ''; // Relative URL since backend serves frontend

    // DOM Elements
    const uploadZone = document.getElementById('upload-zone');
    const fileInput = document.getElementById('file-input');
    const uploadStatus = document.getElementById('upload-status');
    const documentsList = document.getElementById('documents-list');
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.getElementById('send-btn');
    const chatMessages = document.getElementById('chat-messages');

    // Enable/Disable send button based on input
    chatInput.addEventListener('input', () => {
        sendBtn.disabled = chatInput.value.trim() === '';
    });

    // File Upload Handling
    uploadZone.addEventListener('click', () => fileInput.click());

    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.classList.add('dragover');
    });

    uploadZone.addEventListener('dragleave', () => {
        uploadZone.classList.remove('dragover');
    });

    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.classList.remove('dragover');
        if (e.dataTransfer.files.length) {
            handleFileUpload(e.dataTransfer.files[0]);
        }
    });

    fileInput.addEventListener('change', () => {
        if (fileInput.files.length) {
            handleFileUpload(fileInput.files[0]);
        }
    });

    async function handleFileUpload(file) {
        // Show processing status
        uploadStatus.className = 'status-message';
        uploadStatus.innerHTML = '<i class="ph ph-circle-notch ph-spin"></i> Processing document...';
        
        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch(`${API_BASE_URL}/documents`, {
                method: 'POST',
                body: formData,
            });

            if (response.ok) {
                // Show success
                uploadStatus.className = 'status-message success';
                uploadStatus.innerHTML = '<i class="ph ph-check-circle"></i> Uploaded successfully!';
                
                // Add to document list
                addDocumentToList(file.name);
                
                // Hide success message after 3 seconds
                setTimeout(() => {
                    uploadStatus.classList.add('hidden');
                }, 3000);
            } else {
                throw new Error('Upload failed');
            }
        } catch (error) {
            // Show error
            uploadStatus.className = 'status-message error';
            uploadStatus.innerHTML = '<i class="ph ph-warning-circle"></i> Failed to upload. Is backend running?';
            console.error('Upload Error:', error);
        }
        
        // Reset file input
        fileInput.value = '';
    }

    function addDocumentToList(filename) {
        const item = document.createElement('div');
        item.className = 'document-item';
        
        let iconClass = 'ph-file-text';
        if (filename.toLowerCase().endsWith('.pdf')) iconClass = 'ph-file-pdf';
        else if (filename.toLowerCase().match(/\.docx?$/)) iconClass = 'ph-file-doc';

        item.innerHTML = `
            <i class="ph ${iconClass}"></i>
            <span title="${filename}">${filename}</span>
        `;
        documentsList.appendChild(item);
    }

    // Chat Handling
    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const question = chatInput.value.trim();
        if (!question) return;

        // Clear input & disable button
        chatInput.value = '';
        sendBtn.disabled = true;

        // Add User Message to UI
        appendMessage(question, 'user');

        // Add Loading Indicator
        const loadingId = appendLoadingIndicator();

        try {
            const response = await fetch(`${API_BASE_URL}/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ question }),
            });

            if (response.ok) {
                const data = await response.json();
                removeElement(loadingId);
                appendMessage(data.answer, 'ai');
            } else {
                throw new Error('Chat failed test');
            }
        } catch (error) {
            console.error('Chat Error:', error);
            removeElement(loadingId);
            appendMessage('Sorry, I encountered an error connecting to the server. Please check if the backend is running.', 'ai');
        }
    });

    function appendMessage(text, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        
        const icon = sender === 'user' ? 'ph-user' : 'ph-robot';
        const iconStyle = sender === 'user' ? 'ph' : 'ph-fill';
        
        // Convert simple markdown-like syntax to HTML (basic implementation)
        const formattedText = text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\n/g, '<br>');

        messageDiv.innerHTML = `
            <div class="message-avatar">
                <i class="${iconStyle} ${icon}"></i>
            </div>
            <div class="message-bubble">
                <p>${formattedText}</p>
            </div>
        `;
        
        chatMessages.appendChild(messageDiv);
        scrollToBottom();
    }

    function appendLoadingIndicator() {
        const id = 'loading-' + Date.now();
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message ai-message';
        messageDiv.id = id;
        
        messageDiv.innerHTML = `
            <div class="message-avatar">
                <i class="ph-fill ph-robot"></i>
            </div>
            <div class="message-bubble">
                <div class="typing-indicator">
                    <div class="dot"></div>
                    <div class="dot"></div>
                    <div class="dot"></div>
                </div>
            </div>
        `;
        
        chatMessages.appendChild(messageDiv);
        scrollToBottom();
        return id;
    }

    function removeElement(id) {
        const el = document.getElementById(id);
        if (el) el.remove();
    }

    function scrollToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Input height auto-adjust (nice to have)
    /*
    chatInput.addEventListener('input', function() {
        this.style.height = 'auto';
        this.style.height = (this.scrollHeight) + 'px';
    });
    */
});
