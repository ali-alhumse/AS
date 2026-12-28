export function renderHeartScene({ app, nextSlide }) {
    console.log("Heart slide loaded");

    app.innerHTML = `
        <div class="scene-viewport heart-viewport" style="background: linear-gradient(to bottom, #1a0a1f, #0a0515);">
            <div class="heart-scene-ornaments" aria-hidden="true">
                <span class="heart-ornament ornament-heart ornament-one">ღ</span>
                <span class="heart-ornament ornament-symbol ornament-two">𓆩𝘼𓆪</span>
                <span class="heart-ornament ornament-name ornament-three">Asma</span>
                <span class="heart-ornament ornament-name ornament-four">my love</span>
                <span class="heart-ornament ornament-name ornament-five">lidya</span>
            </div>
            <canvas class="heart-canvas" id="heartCanvas"></canvas>
            <p class="heart-instruction" dir="rtl">اضغطي على الشاشة بشكل مستمر ღ</p>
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
    window.addEventListener('resize', handleResize);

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
        680,
        Math.max(280, Math.round((viewportWidth * viewportHeight) / 950))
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
            baseHue: 330 + Math.random() * 30,
            baseSaturation: 80 + Math.random() * 20,
            baseLightness: 70 + Math.random() * 20,
            speed: 0.002 + Math.random() * 0.003,
            angle: t,
            orbitRadius: 5 + Math.random() * 15,
            timeOffset: Math.random() * Math.PI * 2
        });
    }

    let letterTargets = [];

    function buildLetterTargets() {
        const sampleCanvas = document.createElement('canvas');
        sampleCanvas.width = 240;
        sampleCanvas.height = 240;
        const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });
        sampleCtx.font = 'bold 190px Arial, sans-serif';
        sampleCtx.textAlign = 'center';
        sampleCtx.textBaseline = 'middle';
        sampleCtx.fillStyle = '#fff';
        sampleCtx.fillText('A', 120, 124);

        const pixels = sampleCtx.getImageData(0, 0, 240, 240).data;
        const samples = [];
        for (let y = 0; y < 240; y += 3) {
            for (let x = 0; x < 240; x += 3) {
                if (pixels[(y * 240 + x) * 4 + 3] > 100) {
                    samples.push({
                        x: (x - 120) / 120,
                        y: (y - 120) / 120
                    });
                }
            }
        }

        letterTargets = particles.map((_, index) => {
            const sample = samples[(index * samples.length / particles.length) | 0] || { x: 0, y: 0 };
            return {
                x: centerX + sample.x * heartSize * 0.56,
                y: centerY + sample.y * heartSize * 0.56
            };
        });
    }

    buildLetterTargets();

    const backgroundHearts = Array.from({
        length: Math.min(24, Math.max(12, Math.round(viewportWidth / 45)))
    }, (_, index) => ({
        x: Math.random() * viewportWidth,
        y: Math.random() * viewportHeight,
        size: 5 + Math.random() * 10,
        opacity: 0.12 + Math.random() * 0.14,
        drift: 0.15 + Math.random() * 0.3,
        phase: Math.random() * Math.PI * 2,
        color: `hsl(${190 + (index % 4) * 22}, 80%, 68%)`
    }));

    function drawBackgroundHearts(frameScale) {
        backgroundHearts.forEach(heart => {
            heart.y -= heart.drift * frameScale;
            if (heart.y < -heart.size * 2) {
                heart.y = viewportHeight + heart.size * 2;
                heart.x = Math.random() * viewportWidth;
            }

            const y = heart.y + Math.sin(time * heart.drift + heart.phase) * 8;
            const x = heart.x + Math.cos(time * heart.drift * 0.7 + heart.phase) * 4;
            const pulse = 0.85 + Math.sin(time + heart.phase) * 0.15;

            ctx.save();
            ctx.globalAlpha = heart.opacity;
            ctx.fillStyle = heart.color;
            ctx.shadowColor = heart.color;
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.moveTo(x, y + heart.size * 0.35 * pulse);
            ctx.bezierCurveTo(
                x - heart.size * 0.9,
                y - heart.size * 0.35,
                x - heart.size * 0.55,
                y - heart.size,
                x,
                y - heart.size * 0.35
            );
            ctx.bezierCurveTo(
                x + heart.size * 0.55,
                y - heart.size,
                x + heart.size * 0.9,
                y - heart.size * 0.35,
                x,
                y + heart.size * 0.35 * pulse
            );
            ctx.fill();
            ctx.restore();
        });
    }

    function handleResize() {
        resizeCanvas();
        buildLetterTargets();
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
        if (!isPointerDown) isInteracting = false;
    };

    const handlePointerDown = (e) => {
        isPointerDown = true;
        targetShapeBlend = 1;
        isInteracting = false;
        canvas.setPointerCapture?.(e.pointerId);
    };

    const handlePointerUp = (e) => {
        isPointerDown = false;
        targetShapeBlend = 0;
        canvas.releasePointerCapture?.(e.pointerId);
    };

    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointerup', handlePointerUp);
    canvas.addEventListener('pointercancel', handlePointerUp);
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
    canvas.addEventListener('pointerleave', handlePointerLeave);

    let animationId = null;
    let time = 0;
    let glowPhase = 0;
    let lastFrameTime = 0;
    let isActive = true;
    let isVisible = !document.hidden;
    let shapeBlend = 0;
    let targetShapeBlend = 0;
    let isPointerDown = false;

    function animate(timestamp) {
        if (!isActive || !isVisible) {
            animationId = null;
            return;
        }
        const deltaMs = lastFrameTime ? Math.min(50, timestamp - lastFrameTime) : 16.67;
        const frameScale = deltaMs / 16.67;
        lastFrameTime = timestamp;
        if (!prefersReducedMotion) animationId = requestAnimationFrame(animate);

        time += 0.01 * frameScale;
        glowPhase += 0.03 * frameScale;
        shapeBlend += (targetShapeBlend - shapeBlend) * Math.min(1, 0.12 * frameScale);

        // مسح اللوحة بالكامل مع إبقاء خلفية المشهد الثابتة خلفها.
        ctx.globalAlpha = 1;
        ctx.clearRect(0, 0, viewportWidth, viewportHeight);
        drawBackgroundHearts(frameScale);

        // تحديث ورسم الجسيمات
        particles.forEach((particle, particleIndex) => {
            // حركة مدارية حول نقطة القلب الأصلية
            particle.angle += particle.speed * frameScale;

            // حساب الموضع المستهدف مع حركة مدارية
            const orbitX = Math.cos(particle.angle + particle.timeOffset) * particle.orbitRadius;
            const orbitY = Math.sin(particle.angle + particle.timeOffset) * particle.orbitRadius;

            // الموضع المستهدف للقلب مع مدار خفيف
            const targetPoint = heartPoint(particle.angle, 0.8);
            const heartTargetX = targetPoint.x + orbitX;
            const heartTargetY = targetPoint.y + orbitY;
            const letterTarget = letterTargets[particleIndex] || { x: centerX, y: centerY };
            const targetX = heartTargetX + (letterTarget.x - heartTargetX) * shapeBlend;
            const targetY = heartTargetY + (letterTarget.y - heartTargetY) * shapeBlend;

            // تأثير المؤشر أثناء العودة إلى القلب فقط
            const dx = particle.x - mouseX;
            const dy = particle.y - mouseY;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (isInteracting && !isPointerDown && shapeBlend < 0.15 && distance < 100) {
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
            const displayHue = particle.baseHue + (205 - particle.baseHue) * shapeBlend;
            const displaySaturation = particle.baseSaturation + (88 - particle.baseSaturation) * shapeBlend;
            const displayLightness = particle.baseLightness + (68 - particle.baseLightness) * shapeBlend;
            const displayColor = `hsl(${displayHue}, ${displaySaturation}%, ${displayLightness}%)`;

            // رسم هالة خفيفة بلون الجسيم الحالي.
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, currentSize * 3, 0, Math.PI * 2);
            ctx.globalAlpha = 0.14 * (1 - shapeBlend);
            ctx.fillStyle = displayColor;
            ctx.fill();

            // نقطة مركزية ساطعة
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, currentSize * 0.4, 0, Math.PI * 2);
            ctx.globalAlpha = 1;
            ctx.fillStyle = shapeBlend > 0.01 ? displayColor : '#ffffff';
            ctx.fill();
        });

        ctx.globalAlpha = 1;

        // تختفي خطوط الربط أثناء الضغط، وتعود فور رفع الإصبع.
        if (!isPointerDown) drawConnections();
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
        window.removeEventListener('resize', handleResize);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        canvas.removeEventListener('pointermove', handlePointerMove);
        canvas.removeEventListener('pointerdown', handlePointerDown);
        canvas.removeEventListener('pointerup', handlePointerUp);
        canvas.removeEventListener('pointercancel', handlePointerUp);
        canvas.removeEventListener('touchmove', handleTouchMove);
        canvas.removeEventListener('pointerleave', handlePointerLeave);
        nextButton.removeEventListener('click', handleNext);
        nextSlide();
    };
    nextButton.addEventListener('click', handleNext);

    return () => {
        isActive = false;
        if (animationId !== null) cancelAnimationFrame(animationId);
        window.removeEventListener('resize', handleResize);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        canvas.removeEventListener('pointermove', handlePointerMove);
        canvas.removeEventListener('pointerdown', handlePointerDown);
        canvas.removeEventListener('pointerup', handlePointerUp);
        canvas.removeEventListener('pointercancel', handlePointerUp);
        canvas.removeEventListener('touchmove', handleTouchMove);
        canvas.removeEventListener('pointerleave', handlePointerLeave);
        nextButton.removeEventListener('click', handleNext);
    };
}
