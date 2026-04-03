document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    // Upload Elements
    const uploadArea = document.getElementById('upload-area');
    const fileInput = document.getElementById('file-input');
    const fileInfo = document.getElementById('file-info');
    const fileName = document.getElementById('file-name');
    const removeFileBtn = document.getElementById('remove-file');
    const extractBtn = document.getElementById('extract-btn');
    
    // Manual Elements
    const manualText = document.getElementById('manual-text');
    const useTextBtn = document.getElementById('use-text-btn');
    
    // Preview & Action Elements
    const previewText = document.getElementById('preview-text');
    const convertBtn = document.getElementById('convert-btn');
    const statusBadge = document.getElementById('status-badge');
    
    // UI Elements
    const loader = document.getElementById('loader');
    const loaderText = document.getElementById('loader-text');
    const toastContainer = document.getElementById('toast-container');
    const historyList = document.getElementById('history-list');
    const historyPanel = document.getElementById('history-panel');

    let selectedFile = null;
    let currentExtractedText = "";

    // Initialize App
    loadHistory();

    // 1. Tab Switching Logic
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.add('hidden'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            const targetId = `${btn.dataset.tab}-tab`;
            const content = document.getElementById(targetId);
            content.classList.remove('hidden');
            content.classList.add('active');
        });
    });

    // 2. Drag and Drop Logic
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        uploadArea.addEventListener(eventName, () => uploadArea.classList.add('dragover'), false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, () => uploadArea.classList.remove('dragover'), false);
    });

    uploadArea.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleFiles(files);
    });

    fileInput.addEventListener('change', function() {
        handleFiles(this.files);
    });

    function handleFiles(files) {
        if (files.length > 0) {
            const file = files[0];
            if (file.name.endsWith('.docx')) {
                selectedFile = file;
                fileName.textContent = file.name;
                uploadArea.classList.add('hidden');
                fileInfo.classList.remove('hidden');
                extractBtn.disabled = false;
                showToast('File selected successfully', 'success');
            } else {
                showToast('Invalid file format. Please upload a .docx file', 'error');
            }
        }
    }

    removeFileBtn.addEventListener('click', () => {
        selectedFile = null;
        fileInput.value = '';
        uploadArea.classList.remove('hidden');
        fileInfo.classList.add('hidden');
        extractBtn.disabled = true;
        resetPreview();
    });

    // 3. Manual Text Handling
    useTextBtn.addEventListener('click', () => {
        const text = manualText.value.trim();
        if (text) {
            currentExtractedText = text;
            previewText.value = text;
            updateStatusReady();
            showToast('Text ready for conversion', 'success');
        } else {
            showToast('Please enter some text first', 'error');
        }
    });

    // 4. API Calls

    // Extract Text from DOCX
    extractBtn.addEventListener('click', async () => {
        if (!selectedFile) return;

        const formData = new FormData();
        formData.append('file', selectedFile);

        showLoader('Extracting text from DOCX...');

        try {
            const response = await fetch('/api/extract', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (response.ok) {
                currentExtractedText = data.text;
                previewText.value = currentExtractedText;
                updateStatusReady();
                showToast('Text extracted successfully', 'success');
            } else {
                throw new Error(data.error || 'Extraction failed');
            }
        } catch (error) {
            showToast(error.message, 'error');
            resetPreview();
        } finally {
            hideLoader();
        }
    });

    // Convert Text to PDF
    convertBtn.addEventListener('click', async () => {
        if (!currentExtractedText) {
            showToast('No text to convert', 'error');
            return;
        }

        showLoader('Generating highly-formatted PDF...');

        try {
            const response = await fetch('/api/convert', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ text: currentExtractedText })
            });

            if (response.ok) {
                // Get filename from header or generate one
                const contentDisposition = response.headers.get('Content-Disposition');
                let filename = `Kannada_Doc_${Date.now()}.pdf`;
                if (contentDisposition && contentDisposition.indexOf('filename=') !== -1) {
                    filename = contentDisposition.split('filename=')[1].replace(/"/g, '');
                }

                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.style.display = 'none';
                a.href = url;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);

                showToast('PDF generated and downloaded!', 'success');
                saveToHistory(filename, currentExtractedText.substring(0, 50) + "...");
            } else {
                const data = await response.json();
                throw new Error(data.error || 'Conversion failed');
            }
        } catch (error) {
            showToast(error.message, 'error');
        } finally {
            hideLoader();
        }
    });

    // 5. Utilities
    function updateStatusReady() {
        convertBtn.disabled = false;
        statusBadge.textContent = 'Ready for Conversion';
        statusBadge.classList.add('ready');
    }

    function resetPreview() {
        currentExtractedText = '';
        previewText.value = '';
        convertBtn.disabled = true;
        statusBadge.textContent = 'Awaiting Input';
        statusBadge.classList.remove('ready');
    }

    function showLoader(msg) {
        loaderText.textContent = msg;
        loader.classList.remove('hidden');
    }

    function hideLoader() {
        loader.classList.add('hidden');
    }

    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = type === 'success' ? 'check-circle' : 'warning-circle';
        
        toast.innerHTML = `
            <i class="ph ph-${icon}"></i>
            <span>${message}</span>
        `;
        
        toastContainer.appendChild(toast);
        
        setTimeout(() => {
            if(toast.parentElement) toast.remove();
        }, 5000);
    }

    // 6. History Management
    function loadHistory() {
        const history = JSON.parse(localStorage.getItem('kannada_pdf_history') || '[]');
        
        if (history.length > 0) {
            historyPanel.classList.remove('hidden');
            historyList.innerHTML = '';
            
            history.forEach(item => {
                const li = document.createElement('li');
                li.className = 'history-item';
                
                const date = new Date(item.timestamp).toLocaleString();
                
                li.innerHTML = `
                    <div class="history-info">
                        <span class="history-name">${item.filename}</span>
                        <span class="history-time">${date}</span>
                    </div>
                `;
                historyList.appendChild(li);
            });
        }
    }

    function saveToHistory(filename, snippet) {
        let history = JSON.parse(localStorage.getItem('kannada_pdf_history') || '[]');
        
        history.unshift({
            filename,
            snippet,
            timestamp: Date.now()
        });
        
        // Keep max 10 items
        if (history.length > 10) history.pop();
        
        localStorage.setItem('kannada_pdf_history', JSON.stringify(history));
        loadHistory();
    }
});
