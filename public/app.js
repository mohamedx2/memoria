document.addEventListener('DOMContentLoaded', () => {
    const urlInput = document.getElementById('urlInput');
    const captureBtn = document.getElementById('captureBtn');
    const formatButtons = document.querySelectorAll('.format-toggle button');
    const resultSection = document.getElementById('resultSection');
    const loader = document.getElementById('loader');
    const contentDisplay = document.getElementById('contentDisplay');
    const resultTitle = document.getElementById('resultTitle');
    const copyBtn = document.getElementById('copyBtn');
    const downloadBtn = document.getElementById('downloadBtn');

    let currentFormat = 'markdown';

    // Format selection
    formatButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            formatButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFormat = btn.dataset.format;
        });
    });

    // Capture logic
    async function handleCapture() {
        const url = urlInput.value.trim();
        if (!url) return;

        // Reset UI
        resultSection.classList.add('hidden');
        loader.classList.remove('hidden');
        captureBtn.disabled = true;

        try {
            const apiUrl = `/api/capture?url=${encodeURIComponent(url)}&format=${currentFormat}`;
            const response = await fetch(apiUrl);
            const result = await response.json();

            if (result.success) {
                resultTitle.textContent = result.title;

                let displayValue = '';
                if (currentFormat === 'json') {
                    displayValue = JSON.stringify(result.data, null, 2);
                } else {
                    displayValue = result.data.content;
                }

                contentDisplay.textContent = displayValue;
                resultSection.classList.remove('hidden');
            } else {
                alert(`Erreur: ${result.error}`);
            }
        } catch (error) {
            console.error(error);
            alert("Une erreur réseau est survenue.");
        } finally {
            loader.classList.add('hidden');
            captureBtn.disabled = false;
        }
    }

    captureBtn.addEventListener('click', handleCapture);
    urlInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleCapture();
    });

    // Actions
    copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(contentDisplay.textContent);
        const originalText = copyBtn.textContent;
        copyBtn.textContent = 'Copié !';
        setTimeout(() => copyBtn.textContent = originalText, 2000);
    });

    downloadBtn.addEventListener('click', () => {
        const ext = currentFormat === 'markdown' ? 'md' : currentFormat === 'json' ? 'json' : 'txt';
        const blob = new Blob([contentDisplay.textContent], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `memoria_capture.${ext}`;
        a.click();
        window.URL.revokeObjectURL(url);
    });
});
