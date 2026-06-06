// Intersection Observer for scroll animations
document.addEventListener('DOMContentLoaded', function() {
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    // Observe all fade-in elements
    const fadeElements = document.querySelectorAll('.fade-in');
    fadeElements.forEach(el => observer.observe(el));

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Price Calculator functionality
    const uploadZone = document.getElementById('uploadZone');
    const uploadBtn = document.getElementById('uploadBtn');
    const fileInput = document.getElementById('fileInput');
    const calculatorUpload = document.getElementById('calculatorUpload');
    const calculatorLoading = document.getElementById('calculatorLoading');
    const calculatorResult = document.getElementById('calculatorResult');
    const loadingText = document.getElementById('loadingText');
    const progressFill = document.getElementById('progressFill');
    const fileName = document.getElementById('fileName');
    const resetBtn = document.getElementById('resetBtn');
    const qualitySlider = document.getElementById('qualitySlider');
    const qualityLabels = document.querySelectorAll('.quality-labels span');
    const orderBtn = document.getElementById('orderBtn');
    const filePreview = document.getElementById('filePreview');
    const previewFileName = document.getElementById('previewFileName');
    const previewFileSize = document.getElementById('previewFileSize');
    const modelDetected = document.getElementById('modelDetected');
    const modelInsights = document.getElementById('modelInsights');
    const insightVolume = document.getElementById('insightVolume');
    const insightPolygons = document.getElementById('insightPolygons');
    const insightDimensions = document.getElementById('insightDimensions');
    const insightSurface = document.getElementById('insightSurface');
    const techToggleBtns = document.querySelectorAll('.tech-toggle-btn');
    const materialOptions = document.querySelectorAll('.material-option');
    const fdmMaterials = document.getElementById('fdmMaterials');
    const slaMaterials = document.getElementById('slaMaterials');
    const basePrice = document.getElementById('basePrice');
    const complexityFactor = document.getElementById('complexityFactor');
    const qualityMultiplier = document.getElementById('qualityMultiplier');
    const priceValue = document.getElementById('priceValue');

    let currentTechnology = 'fdm';
    let currentMaterial = 'pla';
    let currentQuality = 2;
    let currentAnalysis = null;
    let currentFile = null;

    // File upload handlers
    uploadBtn.addEventListener('click', () => fileInput.click());
    uploadZone.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFileUpload(e.target.files[0]);
        }
    });

    // Drag and drop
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
        if (e.dataTransfer.files.length > 0) {
            handleFileUpload(e.dataTransfer.files[0]);
        }
    });

    function handleFileUpload(file) {
        const validExtensions = ['.stl', '.obj', '.3mf'];
        const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
        
        if (!validExtensions.includes(fileExtension)) {
            alert('Please upload a .STL, .OBJ, or .3MF file');
            return;
        }

        currentFile = file;
        fileName.textContent = file.name;
        previewFileName.textContent = file.name;
        previewFileSize.textContent = formatFileSize(file.size);
        
        uploadAndAnalyzeModel(file);
    }

    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    function generateDemoAnalysis(fileSize) {
        // Generate realistic demo values based on file size
        // File size in KB roughly correlates with model complexity
        const sizeKB = fileSize / 1024;
        
        // Volume: larger files typically have larger volumes (5-200 cm³ range)
        const volume = Math.min(Math.max(sizeKB * 0.5, 5), 200);
        
        // Polygon count: correlates with file size (1000-100000 range)
        const polygons = Math.min(Math.max(Math.floor(sizeKB * 500), 1000), 100000);
        
        // Dimensions: realistic proportions based on volume
        const baseDim = Math.pow(volume * 1000, 1/3); // cube root of volume in mm³
        const x = (baseDim * (0.8 + Math.random() * 0.4)).toFixed(1);
        const y = (baseDim * (0.6 + Math.random() * 0.8)).toFixed(1);
        const z = (baseDim * (0.5 + Math.random() * 1.0)).toFixed(1);
        
        // Surface area: roughly proportional to volume^(2/3)
        const surfaceArea = (Math.pow(volume * 1000, 2/3) * 6 * (0.8 + Math.random() * 0.4)).toFixed(0);
        
        // Complexity factor based on polygon count
        let complexityFactor;
        if (polygons < 10000) {
            complexityFactor = 1.0;
        } else if (polygons < 50000) {
            complexityFactor = 1.1;
        } else {
            complexityFactor = 1.25;
        }
        
        return {
            volume_cm3: volume.toFixed(2),
            surface_area_mm2: parseInt(surfaceArea),
            polygon_count: polygons,
            dimensions_mm: { x: parseFloat(x), y: parseFloat(y), z: parseFloat(z) },
            complexity_factor: complexityFactor,
            is_valid: true
        };
    }

    function uploadAndAnalyzeModel(file) {
        calculatorUpload.classList.add('hidden');
        calculatorLoading.classList.remove('hidden');
        progressFill.style.width = '0%';
        
        const loadingSteps = [
            { text: 'Parsing STL geometry...', progress: 30 },
            { text: 'Calculating mesh volume...', progress: 60 },
            { text: 'Analyzing polygon structure...', progress: 90 },
            { text: 'Finalizing analysis...', progress: 100 }
        ];
        
        let stepIndex = 0;
        
        const updateLoading = () => {
            if (stepIndex < loadingSteps.length) {
                loadingText.textContent = loadingSteps[stepIndex].text;
                progressFill.style.width = loadingSteps[stepIndex].progress + '%';
                stepIndex++;
            }
        };
        
        updateLoading();
        const loadingInterval = setInterval(updateLoading, 800);
        
        // Simulate analysis with demo data
        setTimeout(() => {
            clearInterval(loadingInterval);
            progressFill.style.width = '100%';
            
            // Generate demo analysis based on file size
            currentAnalysis = generateDemoAnalysis(file.size);
            
            setTimeout(() => {
                showResults();
            }, 300);
        }, 3200); // Total simulation time
    }

    function showResults() {
        calculatorLoading.classList.add('hidden');
        calculatorResult.classList.remove('hidden');
        
        // Show file preview and model detected
        filePreview.classList.remove('hidden');
        setTimeout(() => {
            modelDetected.classList.remove('hidden');
        }, 300);
        
        // Show model insights
        setTimeout(() => {
            modelInsights.classList.remove('hidden');
            displayModelInsights();
        }, 600);
        
        // Calculate initial price
        calculatePrice();
    }

    function displayModelInsights() {
        if (!currentAnalysis) return;
        
        insightVolume.textContent = currentAnalysis.volume_cm3 + ' cm³';
        insightPolygons.textContent = currentAnalysis.polygon_count.toLocaleString();
        
        const dims = currentAnalysis.dimensions_mm;
        insightDimensions.textContent = `${dims.x} × ${dims.y} × ${dims.z} mm`;
        
        insightSurface.textContent = currentAnalysis.surface_area_mm2.toLocaleString() + ' mm²';
    }

    function calculatePrice() {
        if (!currentAnalysis) return;
        
        // Frontend-only price calculation
        const volume = currentAnalysis.volume_cm3;
        const complexity = currentAnalysis.complexity_factor;
        const qualityMult = [0.8, 1.0, 1.2][currentQuality - 1];
        
        // Get material cost based on current selection
        let materialCost = 0.15;
        const activeMaterial = document.querySelector('.material-option.active');
        if (activeMaterial) {
            materialCost = parseFloat(activeMaterial.dataset.cost);
        }
        
        const base = volume * materialCost;
        const final = base * complexity * qualityMult;
        
        basePrice.textContent = '$' + base.toFixed(2);
        complexityFactor.textContent = complexity.toFixed(1) + 'x';
        qualityMultiplier.textContent = qualityMult.toFixed(1) + 'x';
        priceValue.textContent = '$' + final.toFixed(2);
    }

    // Technology toggle
    techToggleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            techToggleBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentTechnology = btn.dataset.tech;
            
            // Switch material groups
            if (currentTechnology === 'fdm') {
                fdmMaterials.classList.remove('hidden');
                slaMaterials.classList.add('hidden');
                currentMaterial = 'pla';
            } else {
                fdmMaterials.classList.add('hidden');
                slaMaterials.classList.remove('hidden');
                currentMaterial = 'standard';
            }
            
            // Update active material
            materialOptions.forEach(opt => opt.classList.remove('active'));
            const firstMaterial = document.querySelector(`#${currentTechnology}Materials .material-option`);
            if (firstMaterial) firstMaterial.classList.add('active');
            
            calculatePrice();
        });
    });

    // Material options
    materialOptions.forEach(btn => {
        btn.addEventListener('click', () => {
            materialOptions.forEach(opt => opt.classList.remove('active'));
            btn.classList.add('active');
            currentMaterial = btn.dataset.material;
            calculatePrice();
        });
    });

    // Quality slider
    qualitySlider.addEventListener('input', (e) => {
        currentQuality = parseInt(e.target.value);
        qualityLabels.forEach((label, index) => {
            label.classList.toggle('active', index === currentQuality - 1);
        });
        calculatePrice();
    });

    // Reset button
    resetBtn.addEventListener('click', () => {
        calculatorResult.classList.add('hidden');
        filePreview.classList.add('hidden');
        modelDetected.classList.add('hidden');
        modelInsights.classList.add('hidden');
        calculatorUpload.classList.remove('hidden');
        fileInput.value = '';
        currentFile = null;
        currentAnalysis = null;
        currentTechnology = 'fdm';
        currentMaterial = 'pla';
        currentQuality = 2;
        
        // Reset technology toggle
        techToggleBtns.forEach(b => b.classList.remove('active'));
        techToggleBtns[0].classList.add('active');
        
        // Reset material groups
        fdmMaterials.classList.remove('hidden');
        slaMaterials.classList.add('hidden');
        
        // Reset material options
        materialOptions.forEach(opt => opt.classList.remove('active'));
        const firstMaterial = document.querySelector('#fdmMaterials .material-option');
        if (firstMaterial) firstMaterial.classList.add('active');
        
        // Reset quality slider
        qualitySlider.value = 2;
        qualityLabels.forEach((label, index) => {
            label.classList.toggle('active', index === 1);
        });
    });

    // Order button
    orderBtn.addEventListener('click', () => {
        alert('Order functionality would be implemented here');
    });
});
