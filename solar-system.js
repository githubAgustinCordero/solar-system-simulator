class CelestialBody {
    constructor(name, x, y, radius, color, speed, mass, trailLength = 0) {
        this.name = name;
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.color = color;
        this.speed = speed;
        this.mass = mass;
        this.angle = 0;
        this.trail = [];
        this.trailLength = trailLength;
        this.distanceFromSun = Math.sqrt(x * x + y * y);
    }

    update(deltaTime, speedMultiplier = 1) {
        // Usar velocidad orbital real en lugar de cálculo simplificado
        // Las distancias están en unidades astronómicas (UA) convertidas a píxeles
        // Las velocidades están en km/s, pero necesitamos convertir a unidades apropiadas
        const orbitalSpeed = this.speed * 0.1; // Escalar para simulación visual
        this.angle += (orbitalSpeed * speedMultiplier * deltaTime) / this.distanceFromSun;

        // Actualizar posición usando órbita circular
        this.x = Math.cos(this.angle) * this.distanceFromSun;
        this.y = Math.sin(this.angle) * this.distanceFromSun;

        // Add to trail
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > this.trailLength) {
            this.trail.shift();
        }
    }

    draw(ctx, offsetX, offsetY, zoom) {
        const screenX = offsetX + this.x * zoom;
        const screenY = offsetY + this.y * zoom;

        // Draw trail
        if (this.trail.length > 1) {
            ctx.strokeStyle = this.color;
            ctx.globalAlpha = 0.3;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(offsetX + this.trail[0].x * zoom, offsetY + this.trail[0].y * zoom);
            for (let i = 1; i < this.trail.length; i++) {
                ctx.lineTo(offsetX + this.trail[i].x * zoom, offsetY + this.trail[i].y * zoom);
            }
            ctx.stroke();
            ctx.globalAlpha = 1;
        }

        // Draw body
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(screenX, screenY, this.radius * zoom, 0, Math.PI * 2);
        ctx.fill();

        // Glow effect
        ctx.shadowColor = this.color;
        ctx.shadowBlur = this.radius * zoom * 2;
        ctx.beginPath();
        ctx.arc(screenX, screenY, this.radius * zoom * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    drawLabel(ctx, offsetX, offsetY, zoom) {
        const screenX = offsetX + this.x * zoom;
        const screenY = offsetY + this.y * zoom;

        ctx.fillStyle = this.color;
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(this.name, screenX, screenY - this.radius * zoom - 10);
    }
}

class Asteroid {
    constructor(x, y, radius, color) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.color = color;
        this.vx = 0; // Se configurará desde createAsteroids
        this.vy = 0; // Se configurará desde createAsteroids
        this.angle = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 5;
        this.trail = [];
        this.trailLength = 50;
    }

    update(deltaTime, sun, planets) {
        // Gravitational force towards the sun
        const dxSun = sun.x - this.x;
        const dySun = sun.y - this.y;
        const distanceSun = Math.sqrt(dxSun * dxSun + dySun * dySun);

        let accelX = 0;
        let accelY = 0;

        if (distanceSun > 5) { // Avoid singularity at center
            const force = 30000 / (distanceSun * distanceSun); // Adjusted gravitational constant
            accelX += (dxSun / distanceSun) * force;
            accelY += (dySun / distanceSun) * force;
        }

        // Gravitational forces from planets
        for (let planet of planets) {
            const dx = planet.x - this.x;
            const dy = planet.y - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance > 1) { // Avoid singularity near planets
                const force = 30000 * planet.mass / (distance * distance);
                accelX += (dx / distance) * force;
                accelY += (dy / distance) * force;
            }
        }

        this.vx += accelX * deltaTime;
        this.vy += accelY * deltaTime;

        // Light damping to stabilize orbits
        this.vx *= 0.9995;
        this.vy *= 0.9995;

        this.x += this.vx * deltaTime;
        this.y += this.vy * deltaTime;
        this.angle += this.rotationSpeed * deltaTime;

        // Add to trail
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > this.trailLength) {
            this.trail.shift();
        }
    }

    draw(ctx, offsetX, offsetY, zoom) {
        const screenX = offsetX + this.x * zoom;
        const screenY = offsetY + this.y * zoom;

        // Draw trail
        if (this.trail.length > 1) {
            ctx.strokeStyle = this.color;
            ctx.globalAlpha = 0.2;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(offsetX + this.trail[0].x * zoom, offsetY + this.trail[0].y * zoom);
            for (let i = 1; i < this.trail.length; i++) {
                ctx.lineTo(offsetX + this.trail[i].x * zoom, offsetY + this.trail[i].y * zoom);
            }
            ctx.stroke();
            ctx.globalAlpha = 1;
        }

        // Draw asteroid
        ctx.save();
        ctx.translate(screenX, screenY);
        ctx.rotate(this.angle);
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.rect(-this.radius * zoom * 0.7, -this.radius * zoom * 0.5, this.radius * zoom * 1.4, this.radius * zoom);
        ctx.fill();
        ctx.restore();
    }
}

class SolarSystemSimulator {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());

        // Simulation state
        this.isPaused = false;
        this.showLabels = true;
        this.showOrbits = true;
        this.speedMultiplier = 1;
        this.zoom = 0.3; // Adjusted for outer planets visibility
        this.offsetX = 0;
        this.offsetY = 0;
        this.dayCounter = 0;
        this.deltaTime = 0.016; // ~60 FPS

        // Initialize celestial bodies
        this.sun = new CelestialBody('Sol', 0, 0, 15, '#FDB813', 0, 1, 0);
        this.planets = this.createPlanets();
        this.asteroids = [];
        this.asteroidCount = 50;
        this.createAsteroids(50);

        // Setup controls
        this.setupControls();

        // Start animation
        this.lastTime = Date.now();
        this.animate();
    }

    resizeCanvas() {
        const container = this.canvas.parentElement;
        this.canvas.width = container.clientWidth;
        this.canvas.height = container.clientHeight;
        this.offsetX = this.canvas.width / 2;
        this.offsetY = this.canvas.height / 2;
    }

    createPlanets() {
        // Datos reales de planetas del sistema solar (distancia en UA, velocidad en km/s, masa relativa al Sol)
        return [
            new CelestialBody('Mercurio', 57.9, 0, 3, '#8C7853', 47.87, 1.65e-7, 100), // 0.387 UA, 47.87 km/s
            new CelestialBody('Venus', 108.2, 0, 7, '#FFC649', 35.02, 2.45e-6, 100),   // 0.723 UA, 35.02 km/s
            new CelestialBody('Tierra', 149.6, 0, 7, '#4169E1', 29.78, 3.00e-6, 120),  // 1.000 UA, 29.78 km/s
            new CelestialBody('Marte', 227.9, 0, 5, '#CD5C5C', 24.07, 3.23e-7, 140),   // 1.524 UA, 24.07 km/s
            new CelestialBody('Júpiter', 778.4, 0, 20, '#DAA520', 13.07, 9.55e-4, 150), // 5.203 UA, 13.07 km/s
            new CelestialBody('Saturno', 1426.7, 0, 18, '#DEB887', 9.68, 2.86e-4, 150), // 9.539 UA, 9.68 km/s
            new CelestialBody('Urano', 2871.0, 0, 10, '#4FD0E7', 6.80, 4.37e-5, 150),   // 19.191 UA, 6.80 km/s
            new CelestialBody('Neptuno', 4498.3, 0, 10, '#4166F5', 5.43, 5.15e-5, 150), // 30.061 UA, 5.43 km/s
        ];
    }

    createAsteroids(count) {
        this.asteroids = [];
        for (let i = 0; i < count; i++) {
            // Cinturón de asteroides real: entre 2.7 y 3.3 UA del Sol
            const distance = 270 + Math.random() * 60; // 2.7-3.3 UA en unidades de simulación
            const angle = Math.random() * Math.PI * 2;

            // Posición inicial
            const x = Math.cos(angle) * distance;
            const y = Math.sin(angle) * distance;

            // Velocidad orbital realista para asteroides (más lenta que planetas)
            const orbitalSpeed = Math.sqrt(50000 / distance) * (0.7 + Math.random() * 0.6); // Variación natural

            // Dirección perpendicular al radio vector
            const vx = -Math.sin(angle) * orbitalSpeed;
            const vy = Math.cos(angle) * orbitalSpeed;

            // Crear asteroide con velocidad inicial calculada
            const asteroid = new Asteroid(x, y, 1 + Math.random() * 2, '#888888');
            asteroid.vx = vx;
            asteroid.vy = vy;
            this.asteroids.push(asteroid);
        }
    }

    setupControls() {
        const asteroidSlider = document.getElementById('asteroidSlider');
        const speedSlider = document.getElementById('speedSlider');
        const zoomSlider = document.getElementById('zoomSlider');
        const togglePauseBtn = document.getElementById('togglePauseBtn');
        const resetBtn = document.getElementById('resetBtn');
        const toggleLabelsBtn = document.getElementById('toggleLabelsBtn');
        const toggleOrbitsBtn = document.getElementById('toggleOrbitsBtn');

        asteroidSlider.addEventListener('change', (e) => {
            const newCount = parseInt(e.target.value);
            this.asteroidCount = newCount;
            this.createAsteroids(newCount);
            document.getElementById('asteroidCount').textContent = newCount;
        });

        speedSlider.addEventListener('input', (e) => {
            this.speedMultiplier = parseFloat(e.target.value);
            document.getElementById('speedValue').textContent = this.speedMultiplier.toFixed(1) + 'x';
        });

        zoomSlider.addEventListener('input', (e) => {
            this.zoom = parseFloat(e.target.value);
            document.getElementById('zoomValue').textContent = Math.round(this.zoom * 100) + '%';
        });

        togglePauseBtn.addEventListener('click', () => {
            this.isPaused = !this.isPaused;
            togglePauseBtn.textContent = this.isPaused ? '▶ Reanudar' : '⏸ Pausar';
        });

        resetBtn.addEventListener('click', () => {
            this.dayCounter = 0;
            this.planets = this.createPlanets();
            this.createAsteroids(this.asteroidCount);
            this.isPaused = false;
            togglePauseBtn.textContent = '⏸ Pausar';
        });

        toggleLabelsBtn.addEventListener('click', () => {
            this.showLabels = !this.showLabels;
            toggleLabelsBtn.style.opacity = this.showLabels ? '1' : '0.5';
        });

        toggleOrbitsBtn.addEventListener('click', () => {
            this.showOrbits = !this.showOrbits;
            toggleOrbitsBtn.style.opacity = this.showOrbits ? '1' : '0.5';
        });

        // Mouse controls for panning
        let isDragging = false;
        let lastX, lastY;

        this.canvas.addEventListener('mousedown', (e) => {
            isDragging = true;
            lastX = e.clientX;
            lastY = e.clientY;
        });

        this.canvas.addEventListener('mousemove', (e) => {
            if (isDragging) {
                const dx = e.clientX - lastX;
                const dy = e.clientY - lastY;
                this.offsetX += dx;
                this.offsetY += dy;
                lastX = e.clientX;
                lastY = e.clientY;
            }
        });

        this.canvas.addEventListener('mouseup', () => {
            isDragging = false;
        });

        this.canvas.addEventListener('mouseleave', () => {
            isDragging = false;
        });
    }

    drawOrbits() {
        this.ctx.strokeStyle = 'rgba(0, 217, 255, 0.2)';
        this.ctx.lineWidth = 1;
        this.ctx.setLineDash([5, 5]);

        for (let planet of this.planets) {
            const radius = planet.distanceFromSun * this.zoom;
            this.ctx.beginPath();
            this.ctx.arc(this.offsetX, this.offsetY, radius, 0, Math.PI * 2);
            this.ctx.stroke();
        }

        this.ctx.setLineDash([]);
    }

    update() {
        if (!this.isPaused) {
            for (let planet of this.planets) {
                planet.update(this.deltaTime, this.speedMultiplier);
            }

            for (let asteroid of this.asteroids) {
                asteroid.update(this.deltaTime, this.sun, this.planets);
            }

            this.dayCounter += this.deltaTime * this.speedMultiplier;
        }

        document.getElementById('dayCounter').textContent = Math.floor(this.dayCounter);
        document.getElementById('objectCount').textContent = this.planets.length + this.asteroids.length + 1;
    }

    draw() {
        // Clear canvas
        this.ctx.fillStyle = 'rgba(10, 14, 39, 0.1)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw orbits
        if (this.showOrbits) {
            this.drawOrbits();
        }

        // Draw asteroids
        for (let asteroid of this.asteroids) {
            asteroid.draw(this.ctx, this.offsetX, this.offsetY, this.zoom);
        }

        // Draw planets
        for (let planet of this.planets) {
            planet.draw(this.ctx, this.offsetX, this.offsetY, this.zoom);
            if (this.showLabels) {
                planet.drawLabel(this.ctx, this.offsetX, this.offsetY, this.zoom);
            }
        }

        // Draw sun
        this.sun.draw(this.ctx, this.offsetX, this.offsetY, this.zoom);
        if (this.showLabels) {
            this.sun.drawLabel(this.ctx, this.offsetX, this.offsetY, this.zoom);
        }
    }

    animate() {
        const currentTime = Date.now();
        this.deltaTime = Math.min((currentTime - this.lastTime) / 1000, 0.05);
        this.lastTime = currentTime;

        this.update();
        this.draw();

        requestAnimationFrame(() => this.animate());
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new SolarSystemSimulator('solarSystemCanvas');
});
