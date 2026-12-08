document.addEventListener("DOMContentLoaded", () => {
    initStarfield();
    initFireworks();
    renderWishesWall();
    setupInteractions();
});

/* ================= 1. 星空与鼠标狗爪尾迹 ================= */
function initStarfield() {
    const canvas = document.getElementById("starCanvas");
    const ctx = canvas.getContext("2d");
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener("resize", () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });

    const stars = Array.from({ length: 110 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.8 + 0.4,
        alpha: Math.random(),
        speed: Math.random() * 0.02 + 0.005
    }));

    const shootingStars = [];
    const trailParticles = [];

    // 鼠标/触摸移动产生星光尾迹
    function addTrail(x, y) {
        if (Math.random() > 0.45) return;
        trailParticles.push({
            x,
            y,
            size: Math.random() * 6 + 4,
            alpha: 1,
            vx: (Math.random() - 0.5) * 1.2,
            vy: (Math.random() - 0.5) * 1.2 - 0.5
        });
    }

    window.addEventListener("mousemove", (e) => addTrail(e.clientX, e.clientY));
    window.addEventListener("touchmove", (e) => {
        if (e.touches[0]) addTrail(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    function spawnShootingStar() {
        shootingStars.push({
            x: Math.random() * width * 0.8,
            y: Math.random() * height * 0.3,
            len: Math.random() * 80 + 50,
            speed: Math.random() * 8 + 6,
            alpha: 1
        });
    }

    setInterval(() => {
        if (Math.random() < 0.6) spawnShootingStar();
    }, 3200);

    function animate() {
        ctx.clearRect(0, 0, width, height);

        // 绘制闪烁星星
        stars.forEach((s) => {
            s.alpha += s.speed;
            if (s.alpha > 1 || s.alpha < 0.15) s.speed = -s.speed;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 248, 220, ${s.alpha})`;
            ctx.fill();
        });

        // 绘制流星
        for (let i = shootingStars.length - 1; i >= 0; i--) {
            const st = shootingStars[i];
            st.x += st.speed;
            st.y += st.speed * 0.6;
            st.alpha -= 0.018;

            if (st.alpha <= 0) {
                shootingStars.splice(i, 1);
                continue;
            }

            const grad = ctx.createLinearGradient(st.x, st.y, st.x - st.len, st.y - st.len * 0.6);
            grad.addColorStop(0, `rgba(255, 215, 0, ${st.alpha})`);
            grad.addColorStop(1, "rgba(255, 215, 0, 0)");

            ctx.strokeStyle = grad;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(st.x, st.y);
            ctx.lineTo(st.x - st.len, st.y - st.len * 0.6);
            ctx.stroke();
        }

        // 绘制星光小星星尾迹
        for (let i = trailParticles.length - 1; i >= 0; i--) {
            const p = trailParticles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.alpha -= 0.025;
            if (p.alpha <= 0) {
                trailParticles.splice(i, 1);
                continue;
            }
            ctx.fillStyle = `rgba(255, 215, 0, ${p.alpha})`;
            ctx.font = `${p.size * 2}px sans-serif`;
            ctx.fillText("✦", p.x, p.y);
        }

        requestAnimationFrame(animate);
    }

    animate();
}

/* ================= 2. 烟花特效系统 ================= */
let triggerFireworkBurst = () => {};

function initFireworks() {
    const canvas = document.getElementById("fireworksCanvas");
    const ctx = canvas.getContext("2d");
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener("resize", () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });

    const particles = [];
    const colors = ["#FFD700", "#FF7B7B", "#4ECDC4", "#FFBE0B", "#A0C4FF", "#FF99C8"];

    function createExplosion(x, y) {
        const color = colors[Math.floor(Math.random() * colors.length)];
        const count = 48;
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count;
            const velocity = Math.random() * 5 + 2;
            particles.push({
                x,
                y,
                vx: Math.cos(angle) * velocity,
                vy: Math.sin(angle) * velocity,
                alpha: 1,
                color,
                decay: Math.random() * 0.015 + 0.015
            });
        }
    }

    triggerFireworkBurst = (rounds = 5) => {
        for (let r = 0; r < rounds; r++) {
            setTimeout(() => {
                const rx = width * (0.2 + Math.random() * 0.6);
                const ry = height * (0.15 + Math.random() * 0.45);
                createExplosion(rx, ry);
            }, r * 350);
        }
    };

    function loop() {
        ctx.clearRect(0, 0, width, height);
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.06; // 重力
            p.vx *= 0.98;
            p.alpha -= p.decay;

            if (p.alpha <= 0) {
                particles.splice(i, 1);
                continue;
            }

            ctx.beginPath();
            ctx.arc(p.x, p.y, 2.8, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = p.alpha;
            ctx.fill();
            ctx.globalAlpha = 1;
        }
        requestAnimationFrame(loop);
    }

    loop();
}


/* ================= 4. 渲染祝福墙与页面交互 ================= */
function renderWishesWall() {
    const grid = document.getElementById("wishesGrid");
    if (!grid || typeof WISHES_DATA === "undefined") return;

    grid.innerHTML = WISHES_DATA.map((item) => `
        <div class="flip-card" onclick="this.classList.toggle('flipped')">
            <div class="flip-card-inner">
                <div class="flip-card-front">
                    <div class="card-avatar">${item.avatar}</div>
                    <div class="card-sender">${item.sender}</div>
                    <div class="card-tap-tip">✨ 点击翻开祝福卡</div>
                </div>
                <div class="flip-card-back">
                    <div class="wish-content">“${item.message}”</div>
                    <div class="wish-from">—— ${item.sender}（${item.tag}）</div>
                </div>
            </div>
        </div>
    `).join("");
}

function setupInteractions() {
    // 顶部音乐按钮
    document.getElementById("bgmBtn").addEventListener("click", () => {
        musicBox.toggle();
    });

    // 点亮本命星按钮
    const igniteBtn = document.getElementById("igniteStarBtn");
    igniteBtn.addEventListener("click", () => {
        triggerFireworkBurst(7);
        musicBox.start();
        igniteBtn.textContent = "✨ 18岁本命星已点亮！祝站长生日快乐！";
        document.getElementById("igniteHint").textContent = "🎉 往下滑动，还有其他伙伴准备的惊喜哦 ~";
    });

    // 点击守护犬小彩蛋
    document.getElementById("mascotBox").addEventListener("click", () => {
        triggerFireworkBurst(3);
    });

    // 抽取18岁星运盲盒
    const drawBtn = document.getElementById("drawGachaBtn");
    const display = document.getElementById("gachaDisplay");
    let lastIndex = -1;

    drawBtn.addEventListener("click", () => {
        if (typeof GACHA_POOL === "undefined" || GACHA_POOL.length === 0) return;
        drawBtn.disabled = true;
        drawBtn.textContent = "🔮 星盘转动中...";

        setTimeout(() => {
            let idx;
            do {
                idx = Math.floor(Math.random() * GACHA_POOL.length);
            } while (idx === lastIndex && GACHA_POOL.length > 1);
            lastIndex = idx;

            const card = GACHA_POOL[idx];
            display.innerHTML = `
                <span class="gacha-result-rarity">${card.rarity}</span>
                <div class="gacha-result-title">「${card.title}」</div>
                <p class="gacha-result-desc">${card.desc}</p>
            `;
            triggerFireworkBurst(2);
            drawBtn.disabled = false;
            drawBtn.textContent = "🔄 再抽一次 18 岁星运签";
        }, 450);
    });

    // 吹灭18岁生日蜡烛
    const blowBtn = document.getElementById("blowCandleBtn");
    const cakeStage = document.getElementById("cakeStage");
    let blown = false;

    function blowCandles() {
        if (blown) return;
        blown = true;
        document.getElementById("flame1").classList.add("blown-out");
        document.getElementById("flame8").classList.add("blown-out");

        blowBtn.textContent = "🎉 愿望已送达宇宙星海！";
        blowBtn.classList.add("completed");

        triggerFireworkBurst(8);
        musicBox.start();

        setTimeout(() => {
            const letter = document.getElementById("secretLetter");
            letter.classList.remove("hidden");
            letter.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 600);
    }

    blowBtn.addEventListener("click", blowCandles);
    cakeStage.querySelector(".birthday-cake").addEventListener("click", blowCandles);
}
