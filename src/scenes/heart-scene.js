export function renderHeartScene({ app, nextSlide }) {
    console.log("Heart slide loaded");

    app.innerHTML = `
        <div class="scene-viewport heart-viewport" style="background: linear-gradient(to bottom, #1a0a1f, #0a0515);">
            <canvas id="heartCanvas"></canvas>
            <button class="secondary-btn" id="nextFromHeart" type="button" aria-label="المتابعة إلى المشهد التالي"
                style="
                position:absolute;
                bottom: calc(1.5rem + var(--safe-bottom));
                left:50%;
                transform:translate(-50%, 50%);
                z-index:10;
                background: rgba(255, 105, 180, 0.2);
                border: 2px solid #ff69b4;
                color: white;">
                <i class="fa-solid fa-arrow-right"></i> Continue
            </button>
        </div>
    `;

    const canvas = document.getElementById('heartCanvas');
    const ctx = canvas.getContext('2d');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ضبط حجم الكانفاس
    let viewportWidth = window.innerWidth;
    let viewportHeight = window.innerHeight;
    let ratio = Math.min(2, window.devicePixelRatio || 1);

    function resizeCanvas() {
        viewportWidth = window.innerWidth;
        viewportHeight = window.innerHeight;
        ratio = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = Math.round(viewportWidth * ratio);
        canvas.height = Math.round(viewportHeight * ratio);
        canvas.style.width = "100%";
        canvas.style.height = "100%";
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        centerX = viewportWidth / 2;
        centerY = viewportHeight / 2;
        heartSize = Math.min(viewportWidth, viewportHeight) * 0.4;
    }

    let centerX = window.innerWidth / 2;
    let centerY = window.innerHeight / 2;
    let heartSize = Math.min(window.innerWidth, window.innerHeight) * 0.4;
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // معادلة القلب البارامترية الصحيحة
    function heartPoint(t, size = 1) {
        // المعادلة: x = 16 sin³(t), y = 13 cos(t) - 5 cos(2t) - 2 cos(3t) - cos(4t)
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t));
        return {
            x: centerX + x * heartSize * 0.04 * size,
            y: centerY + y * heartSize * 0.04 * size
        };
    }

    // إنشاء جسيمات القلب
    const particles = [];
    const particleCount = Math.min(
        600,
        Math.max(260, Math.round((viewportWidth * viewportHeight) / 1000))
    );

    for (let i = 0; i < particleCount; i++) {
        const t = Math.random() * Math.PI * 2;
        const size = 0.5 + Math.random() * 0.5;
        const point = heartPoint(t, size);

        particles.push({
            x: point.x,
            y: point.y,
            originalX: point.x,
            originalY: point.y,
            size: 2 + Math.random() * 2,
            color: `hsl(${330 + Math.random() * 30}, ${80 + Math.random() * 20}%, ${70 + Math.random() * 20}%)`,
            speed: 0.002 + Math.random() * 0.003,
            angle: t,
            orbitRadius: 5 + Math.random() * 15,
            timeOffset: Math.random() * Math.PI * 2
        });
    }

    // تفاعل الماوس
    let mouseX = centerX;
    let mouseY = centerY;
    let isInteracting = false;

    const handlePointerMove = (e) => {
        const rect = canvas.getBoundingClientRect();
        mouseX = e.clientX - rect.left;
        mouseY = e.clientY - rect.top;
        isInteracting = true;
    };

    const handleTouchMove = (e) => {
        e.preventDefault();
        const rect = canvas.getBoundingClientRect();
        mouseX = e.touches[0].clientX - rect.left;
        mouseY = e.touches[0].clientY - rect.top;
        isInteracting = true;
    };

    const handlePointerLeave = () => {
        mouseX = centerX;
        mouseY = centerY;
        isInteracting = false;
    };

    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
    canvas.addEventListener('pointerleave', handlePointerLeave);

    let animationId = null;
    let time = 0;
    let glowPhase = 0;
    let lastFrameTime = 0;
    let isActive = true;
    let isVisible = !document.hidden;

    function animate(timestamp) {
        if (!isActive || !isVisible) {
            animationId = null;
            return;
        }
        const deltaMs = lastFrameTime ? Math.min(50, timestamp - lastFrameTime) : 16.67;
        const frameScale = deltaMs / 16.67;
        lastFrameTime = timestamp;
        if (!prefersReducedMotion) animationId = requestAnimationFrame(animate);

        // مسح الشاشة بخلفية شفافة
        ctx.fillStyle = 'rgba(26, 10, 31, 0.08)';
        ctx.fillRect(0, 0, viewportWidth, viewportHeight);

        time += 0.01 * frameScale;
        glowPhase += 0.03 * frameScale;

        // تحديث ورسم الجسيمات
        particles.forEach(particle => {
            // حركة مدارية حول نقطة القلب الأصلية
            particle.angle += particle.speed * frameScale;

            // حساب الموضع المستهدف مع حركة مدارية
            const orbitX = Math.cos(particle.angle + particle.timeOffset) * particle.orbitRadius;
            const orbitY = Math.sin(particle.angle + particle.timeOffset) * particle.orbitRadius;

            // الموضع المستهدف (القلب + مدار)
            const targetPoint = heartPoint(particle.angle, 0.8);
            const targetX = targetPoint.x + orbitX;
            const targetY = targetPoint.y + orbitY;

            // تأثير الماوس
            const dx = particle.x - mouseX;
            const dy = particle.y - mouseY;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (isInteracting && distance < 100) {
                const force = (100 - distance) / 100;
                const angle = Math.atan2(dy, dx);

                particle.x += Math.cos(angle) * force * 3;
                particle.y += Math.sin(angle) * force * 3;
            } else {
                // العودة للهدف (قلب + مدار)
                particle.x += (targetX - particle.x) * 0.05;
                particle.y += (targetY - particle.y) * 0.05;
            }

            // حركة نابضية خفيفة
            const pulse = Math.sin(time + particle.timeOffset) * 0.5 + 0.5;
            const currentSize = particle.size * (0.8 + pulse * 0.2);

            // رسم هالة خفيفة دون إنشاء تدرج جديد لكل جسيم في كل إطار.
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, currentSize * 2, 0, Math.PI * 2);
            ctx.globalAlpha = 0.18;
            ctx.fillStyle = particle.color;
            ctx.fill();

            // نقطة مركزية ساطعة
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, currentSize * 0.4, 0, Math.PI * 2);
            ctx.globalAlpha = 1;
            ctx.fillStyle = '#ffffff';
            ctx.fill();
        });

        ctx.globalAlpha = 1;

        drawLetterA();

        // رسم خطوط بين الجسيمات القريبة
        if (!isInteracting) {
            drawConnections();
        }
    }

    function handleVisibilityChange() {
        isVisible = !document.hidden;
        if (isVisible && isActive && !prefersReducedMotion && animationId === null) {
            lastFrameTime = performance.now();
            animationId = requestAnimationFrame(animate);
        }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);

    function drawLetterA() {
        ctx.save();

        const fontSize = heartSize * 0.6;
        ctx.font = `bold ${fontSize}px 'Arial', sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // تدرج لوني للحرف
        const gradient = ctx.createLinearGradient(
            centerX - heartSize * 0.3,
            centerY,
            centerX + heartSize * 0.3,
            centerY
        );
        gradient.addColorStop(0, '#ffb6c1');
        gradient.addColorStop(0.5, '#ff69b4');
        gradient.addColorStop(1, '#ff1493');

        // تأثير توهج متحرك
        const glowSize = 25 + Math.sin(glowPhase) * 10;
        ctx.shadowColor = '#ff69b4';
        ctx.shadowBlur = glowSize;

        // رسم الحرف
        ctx.fillStyle = gradient;
        ctx.fillText('A', centerX, centerY);

        // تأثير حدود
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.strokeText('A', centerX, centerY);

        ctx.restore();
    }

    function drawConnections() {
        ctx.strokeStyle = 'rgba(255, 182, 193, 0.1)';
        ctx.lineWidth = 0.5;

        for (let i = 0; i < particles.length; i += 2) {
            for (let j = i + 1; j < Math.min(i + 10, particles.length); j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < 50) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
    }

    // بدء الرسوم المتحركة؛ في وضع تقليل الحركة نرسم إطارًا ثابتًا فقط.
    animate(performance.now());

    // زر الانتقال
    const nextButton = document.getElementById('nextFromHeart');
    const handleNext = () => {
        isActive = false;
        if (animationId !== null) cancelAnimationFrame(animationId);
        window.removeEventListener('resize', resizeCanvas);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        canvas.removeEventListener('pointermove', handlePointerMove);
        canvas.removeEventListener('touchmove', handleTouchMove);
        canvas.removeEventListener('pointerleave', handlePointerLeave);
        nextButton.removeEventListener('click', handleNext);
        nextSlide();
    };
    nextButton.addEventListener('click', handleNext);

    return () => {
        isActive = false;
        if (animationId !== null) cancelAnimationFrame(animationId);
        window.removeEventListener('resize', resizeCanvas);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        canvas.removeEventListener('pointermove', handlePointerMove);
        canvas.removeEventListener('touchmove', handleTouchMove);
        canvas.removeEventListener('pointerleave', handlePointerLeave);
        nextButton.removeEventListener('click', handleNext);
    };
}
