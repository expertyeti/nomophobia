document.addEventListener('DOMContentLoaded', () => {
    const menuToggle = document.getElementById('mobile-menu');
    const navLinks = document.querySelector('.nav-links');
    const body = document.body;

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            // Activar/Desactivar el menú y la animación del botón
            navLinks.classList.toggle('active');
            menuToggle.classList.toggle('active');
            
            // Bloquear el scroll del fondo cuando el menú está abierto
            body.classList.toggle('no-scroll');
        });

        // Opcional: Cerrar el menú si se hace clic en un enlace
        const links = navLinks.querySelectorAll('a');
        links.forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                menuToggle.classList.remove('active');
                body.classList.remove('no-scroll');
            });
        });
    }
});