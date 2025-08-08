// --- DOM Element References ---
        const mobileMenuButton = document.getElementById('mobile-menu-button');
        const mobileMenu = document.getElementById('mobile-menu');
        const hamburgerIcon = document.getElementById('hamburger-icon');
        const closeIcon = document.getElementById('close-icon');

        const imageUploadArea = document.getElementById('image-upload-area');
        const imageUploadInput = document.getElementById('image-upload-input');
        const analysisSection = document.getElementById('analysis-section');
        const imagePreview = document.getElementById('image-preview');
        const loadingSpinner = document.getElementById('loading-spinner');
        const resultsDisplay = document.getElementById('results-display');
        const diseaseName = document.getElementById('disease-name');
        const confidenceScore = document.getElementById('confidence-score');
        const clearButton = document.getElementById('clear-button');
        const errorDisplay = document.getElementById('error-display');

        // --- Event Listeners ---
        
        mobileMenuButton.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
            hamburgerIcon.classList.toggle('hidden');
            closeIcon.classList.toggle('hidden');
        });

        imageUploadArea.addEventListener('click', () => imageUploadInput.click());
        imageUploadInput.addEventListener('change', handleImageUpload);
        imageUploadArea.addEventListener('dragover', (e) => { e.preventDefault(); imageUploadArea.classList.add('border-green-500', 'bg-green-50'); });
        imageUploadArea.addEventListener('dragleave', () => { imageUploadArea.classList.remove('border-green-500', 'bg-green-50'); });
        imageUploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            imageUploadArea.classList.remove('border-green-500', 'bg-green-50');
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                imageUploadInput.files = files;
                handleImageUpload({ target: imageUploadInput });
            }
        });
        clearButton.addEventListener('click', resetInterface);

        // --- Functions ---

        function handleImageUpload(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    imageUploadArea.classList.add('hidden');
                    analysisSection.classList.remove('hidden');
                    analysisSection.classList.add('fade-in');
                    imagePreview.src = event.target.result;
                    // This function now calls the backend
                    runBackendAnalysis(); 
                }
                reader.readAsDataURL(file);
            }
        }

        /**
         * This function sends the image to your backend for analysis.
         */
        async function runBackendAnalysis() {
            loadingSpinner.classList.remove('hidden');
            resultsDisplay.classList.add('hidden');
            errorDisplay.classList.add('hidden');

            const file = imageUploadInput.files[0];
            const formData = new FormData();
            formData.append('image', file);

            // =================================================================
            // IMPORTANT: REPLACE THIS URL WITH YOUR FRIEND'S BACKEND ENDPOINT
            // =================================================================
            const backendUrl = 'https://your-friend-backend-url.com/detect';

            try {
                // For demonstration, we'll simulate a successful API call
                // In a real scenario, the fetch call would be active.
                if (backendUrl.includes('your-friend-backend-url.com')) {
                     console.warn("Using mock data. Replace the backendUrl to connect to your live API.");
                     await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate network delay
                     const mockResult = { disease_name: 'Tomato Late Blight', confidence: 98.1 };
                     diseaseName.textContent = mockResult.disease_name;
                     confidenceScore.textContent = `${parseFloat(mockResult.confidence).toFixed(1)}%`;
                } else {
                    const response = await fetch(backendUrl, {
                        method: 'POST',
                        body: formData,
                    });

                    if (!response.ok) {
                        const errorData = await response.json().catch(() => null);
                        throw new Error(errorData?.error || `Server responded with ${response.status}: ${response.statusText}`);
                    }

                    const result = await response.json();

                    // IMPORTANT: Make sure these keys ('disease_name', 'confidence')
                    // match exactly what your backend sends in the JSON response.
                    diseaseName.textContent = result.disease_name || 'N/A';
                    confidenceScore.textContent = result.confidence ? `${parseFloat(result.confidence).toFixed(1)}%` : 'N/A';
                }
                
            } catch (error) {
                console.error("Error connecting to the backend:", error);
                showError(`Failed to analyze image. Please try again. (Error: ${error.message})`);
            } finally {
                loadingSpinner.classList.add('hidden');
                resultsDisplay.classList.remove('hidden');
            }
        }

        function showError(message) {
            diseaseName.textContent = "Error";
            confidenceScore.textContent = "0%";
            errorDisplay.textContent = message;
            errorDisplay.classList.remove('hidden');
        }

        function resetInterface() {
            imageUploadInput.value = '';
            analysisSection.classList.add('hidden');
            imageUploadArea.classList.remove('hidden');
            imageUploadArea.classList.add('fade-in');
            imagePreview.src = '';
            resultsDisplay.classList.add('hidden');
            errorDisplay.classList.add('hidden');
        }