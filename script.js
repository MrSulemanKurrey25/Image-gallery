const canvas = document.getElementById('bubbleCanvas');
const ctx = canvas.getContext('2d');

let width, height;
let bubbles = [];
let popParticles = [];
let hue = 0;

function resizeCanvas() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}

class CursorBubble {
    constructor(x, y) {
        this.x = x + (Math.random() - 0.5) * 12;
        this.y = y + (Math.random() - 0.5) * 12;
        this.radius = Math.random() * 6 + 4;
        this.maxRadius = this.radius + Math.random() * 18 + 10;
        
        // Physics: rising motion with gentle swaying
        this.speedY = -(Math.random() * 1.6 + 0.8);
        this.speedX = (Math.random() - 0.5) * 1.5;
        this.swayFreq = Math.random() * 0.05 + 0.02;
        
        this.hue = hue;
        this.alpha = 0.85;
    }

    update() {
        this.x += this.speedX + Math.sin(this.y * this.swayFreq) * 0.5;
        this.y += this.speedY;
        
        if (this.radius < this.maxRadius) {
            this.radius += 0.35;
        }

        this.alpha -= 0.012;
    }

    pop() {
        const particleCount = Math.floor(this.radius * 0.8);
        for (let i = 0; i < particleCount; i++) {
            popParticles.push(new PopParticle(this.x, this.y, this.hue));
        }
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = Math.max(this.alpha, 0);
        ctx.beginPath();
        ctx.arc(this.x, this.y, Math.max(this.radius, 0), 0, Math.PI * 2);
        ctx.strokeStyle = `hsl(${this.hue}, 90%, 65%)`;
        ctx.lineWidth = 1.8;
        ctx.stroke()
        const gradient = ctx.createRadialGradient(
            this.x, this.y, this.radius * 0.2,
            this.x, this.y, this.radius
        );
        gradient.addColorStop(0, `hsla(${this.hue}, 90%, 75%, 0.1)`);
        gradient.addColorStop(1, `hsla(${this.hue}, 90%, 65%, 0.35)`);
        
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(
            this.x - this.radius * 0.35,
            this.y - this.radius * 0.35,
            Math.max(this.radius * 0.22, 0),
            0,
            Math.PI * 2
        );
        ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.fill();

        ctx.restore();
    }
}

class PopParticle {
    constructor(x, y, particleHue) {
        this.x = x;
        this.y = y;
        this.radius = Math.random() * 2 + 1;
        const angle = Math.random() * Math.PI * 2;
        const force = Math.random() * 3 + 1;
        this.speedX = Math.cos(angle) * force;
        this.speedY = Math.sin(angle) * force;
        this.hue = particleHue;
        this.alpha = 1;
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.speedY += 0.05; // Gravity
        this.alpha -= 0.04;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = Math.max(this.alpha, 0);
        ctx.beginPath();
        ctx.arc(this.x, this.y, Math.max(this.radius, 0), 0, Math.PI * 2);
        ctx.fillStyle = `hsl(${this.hue}, 95%, 70%)`;
        ctx.fill();
        ctx.restore();
    }
}

// Track mouse movement
window.addEventListener('mousemove', (e) => {
    for (let i = 0; i < 2; i++) {
        bubbles.push(new CursorBubble(e.clientX, e.clientY));
    }
});

function animateCanvas() {
    ctx.clearRect(0, 0, width, height);

    // Update & draw bubbles
    for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        b.update();
        b.draw();

        if (b.alpha <= 0) {
            b.pop();
            bubbles.splice(i, 1);
        }
    }

    // Update & draw pop particles
    for (let i = popParticles.length - 1; i >= 0; i--) {
        const p = popParticles[i];
        p.update();
        p.draw();

        if (p.alpha <= 0) {
            popParticles.splice(i, 1);
        }
    }

    hue = (hue + 1.2) % 360;
    requestAnimationFrame(animateCanvas);
}

window.addEventListener('resize', resizeCanvas);

// Init Canvas
resizeCanvas();
animateCanvas();

const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const cards = Array.from(document.querySelectorAll('.gallery .card'));

let visibleImages = [];
let currentIndex = 0;

function updateVisibleImages() {
    visibleImages = cards
        .filter(card => card.style.display !== 'none')
        .map(card => card.querySelector('img').src);
}

function openLightbox(src) {
    updateVisibleImages();
    currentIndex = visibleImages.indexOf(src);
    
    if (currentIndex !== -1) {
        lightboxImg.src = visibleImages[currentIndex];
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = 'auto';
}

function changeImage(direction) {
    if (visibleImages.length === 0) return;

    currentIndex += direction;

    if (currentIndex < 0) {
        currentIndex = visibleImages.length - 1;
    } else if (currentIndex >= visibleImages.length) {
        currentIndex = 0;
    }

    lightboxImg.src = visibleImages[currentIndex];
}

document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;
    
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') changeImage(-1);
    if (e.key === 'ArrowRight') changeImage(1);
});

lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
});

const filterButtons = document.querySelectorAll('.filter-buttons button');

filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        filterButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');

        const filter = button.getAttribute('data-filter');

        cards.forEach(card => {
            const category = card.getAttribute('data-category');

            if (filter === 'all' || category === filter) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    });
});