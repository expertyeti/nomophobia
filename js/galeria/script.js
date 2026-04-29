document.addEventListener('DOMContentLoaded', () => {
    const modal = document.getElementById('ig-modal');
    const closeModalBtn = document.querySelector('.close-modal');
    const slidesContainer = document.getElementById('ig-slides');
    const dotsContainer = document.getElementById('ig-dots');
    const captionText = document.getElementById('ig-caption-text');
    const progressBar = document.querySelector('.progress-fill');
    
    const prevBtn = document.querySelector('.prev-arrow');
    const nextBtn = document.querySelector('.next-arrow');
    const likeBtn = document.getElementById('like-btn');

    const body = document.body;
    const cards = document.querySelectorAll('.clickable-card');

    const tooltip = document.getElementById('mobile-tooltip');
    const closeTooltipBtn = document.getElementById('close-tooltip');

    let currentIndex = 0;
    let totalImages = 0;
    let slideInterval;
    const SLIDE_DURATION = 4000; 

    let startX = 0;
    let endX = 0;
    let currentFolderId = null; // Para saber qué tarjeta está abierta

    // --- 0. Tooltip Móvil ---
    if (!localStorage.getItem('galleryTooltipDismissed')) {
        setTimeout(() => {
            if (window.innerWidth <= 768 && tooltip) {
                tooltip.classList.add('show');
            }
        }, 1500);
    }

    function descartarTooltip() {
        if (tooltip && tooltip.classList.contains('show')) {
            tooltip.classList.remove('show');
        }
        localStorage.setItem('galleryTooltipDismissed', 'true');
    }

    if (closeTooltipBtn) {
        closeTooltipBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            descartarTooltip();
        });
    }

    // --- 1. Inicializar Previsualizaciones Automáticas ---
    inicializarPreviews();

    function inicializarPreviews() {
        cards.forEach(card => {
            const folderId = card.getAttribute('data-id');
            const maxImages = parseInt(card.getAttribute('data-images')) || 5;

            const previewContainer = document.createElement('div');
            previewContainer.classList.add('card-preview');

            for (let i = 1; i <= maxImages; i++) {
                const img = document.createElement('img');
                img.src = `images/galeria/${folderId}/${i}.png`;
                img.classList.add('preview-img');
                
                img.onerror = () => { img.remove(); };
                if (i === 1) img.classList.add('active');
                
                previewContainer.appendChild(img);
            }

            const h3 = card.querySelector('h3');
            card.insertBefore(previewContainer, h3);

            let previewIndex = 0;
            const randomTime = Math.floor(Math.random() * 7000) + 3000; 

            setInterval(() => {
                const validImages = Array.from(previewContainer.querySelectorAll('.preview-img'));
                
                if (validImages.length > 1) {
                    validImages[previewIndex].classList.remove('active');
                    previewIndex = (previewIndex + 1) % validImages.length;
                    validImages[previewIndex].classList.add('active');
                }
            }, randomTime);
        });
    }

    // --- 2. Funcionalidad de "Like" (Corazón) ---
    if (likeBtn) {
        likeBtn.addEventListener('click', () => {
            // Alterna la clase liked (rojo y animación)
            likeBtn.classList.toggle('liked');
            
            // Guarda en la memoria del navegador según la tarjeta abierta
            if (likeBtn.classList.contains('liked')) {
                localStorage.setItem(`gallery_liked_${currentFolderId}`, 'true');
            } else {
                localStorage.removeItem(`gallery_liked_${currentFolderId}`);
            }
        });
    }

    // --- 3. Abrir Modal ---
    cards.forEach(card => {
        card.addEventListener('click', () => {
            descartarTooltip();

            const folderId = card.getAttribute('data-id');
            const maxImages = parseInt(card.getAttribute('data-images')) || 5;
            const title = card.getAttribute('data-title');
            
            abrirModal(folderId, maxImages, title);
        });
    });

    // --- 4. Cerrar Modal ---
    closeModalBtn.addEventListener('click', cerrarModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) cerrarModal();
    });

    // --- 5. Flechas de navegación ---
    prevBtn.addEventListener('click', () => {
        diapositivaAnterior();
        iniciarCarrusel(); 
    });

    nextBtn.addEventListener('click', () => {
        siguienteDiapositiva();
        iniciarCarrusel();
    });

    // --- 6. Gestos (Swipe) para móviles ---
    slidesContainer.addEventListener('touchstart', e => {
        startX = e.changedTouches[0].screenX;
    });

    slidesContainer.addEventListener('touchend', e => {
        endX = e.changedTouches[0].screenX;
        manejarSwipe();
    });

    function manejarSwipe() {
        const umbral = 40; 
        if (startX - endX > umbral) {
            siguienteDiapositiva();
            iniciarCarrusel();
        } else if (endX - startX > umbral) {
            diapositivaAnterior();
            iniciarCarrusel();
        }
    }

    // --- Funciones principales del Modal ---
    function abrirModal(folderId, maxImages, title) {
        currentFolderId = folderId; // Guardar ID actual para el sistema de Likes
        
        slidesContainer.innerHTML = '';
        dotsContainer.innerHTML = '';
        captionText.textContent = `Colección: ${title}`;
        
        totalImages = maxImages;
        currentIndex = 0;

        // Recuperar si ya le habíamos dado like a esta colección
        const isLiked = localStorage.getItem(`gallery_liked_${currentFolderId}`) === 'true';
        if (isLiked) {
            likeBtn.classList.add('liked');
        } else {
            likeBtn.classList.remove('liked');
        }

        for (let i = 1; i <= maxImages; i++) {
            const img = document.createElement('img');
            img.src = `images/galeria/${folderId}/${i}.png`;
            img.onerror = () => { img.style.display = 'none'; }; 
            slidesContainer.appendChild(img);

            const dot = document.createElement('div');
            dot.classList.add('ig-dot');
            if (i === 1) dot.classList.add('active');
            
            dot.addEventListener('click', () => irADiapositiva(i - 1));
            dotsContainer.appendChild(dot);
        }

        modal.classList.add('active');
        body.classList.add('no-scroll');
        iniciarCarrusel();
    }

    function cerrarModal() {
        modal.classList.remove('active');
        body.classList.remove('no-scroll');
        detenerCarrusel();
    }

    function iniciarCarrusel() {
        detenerCarrusel();
        animarBarraDeProgreso();
        
        slideInterval = setInterval(() => {
            siguienteDiapositiva();
        }, SLIDE_DURATION);
    }

    function detenerCarrusel() {
        clearInterval(slideInterval);
        progressBar.style.transition = 'none';
        progressBar.style.width = '0%';
    }

    function siguienteDiapositiva() {
        currentIndex++;
        if (currentIndex >= totalImages) {
            currentIndex = 0; 
        }
        actualizarVista();
        animarBarraDeProgreso();
    }

    function diapositivaAnterior() {
        currentIndex--;
        if (currentIndex < 0) {
            currentIndex = totalImages - 1;
        }
        actualizarVista();
    }

    function irADiapositiva(index) {
        currentIndex = index;
        actualizarVista();
        iniciarCarrusel(); 
    }

    function actualizarVista() {
        slidesContainer.style.transform = `translateX(-${currentIndex * 100}%)`;

        const dots = document.querySelectorAll('.ig-dot');
        dots.forEach((dot, index) => {
            if (index === currentIndex) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }

    function animarBarraDeProgreso() {
        progressBar.style.transition = 'none';
        progressBar.style.width = '0%';
        
        void progressBar.offsetWidth; 

        progressBar.style.transition = `width ${SLIDE_DURATION}ms linear`;
        progressBar.style.width = '100%';
    }
});