/* ==================================================
   RELATIONSHIP DATE
================================================== */

const startDate = new Date(
    "2025-12-28T00:00:00+07:00"
);


/* ==================================================
   ANNIVERSARY SIMULATION
================================================== */

// true  = SIMULASI
// false = WAKTU ASLI

const simulationMode = true;


// Simulasi hanya aktif di perangkat lokal

const localPreview = [
    "localhost",
    "127.0.0.1",
    "[::1]",
    ""
].includes(location.hostname);


// Waktu awal simulasi

const simStart = Date.parse(
    "2026-12-27T23:59:55+07:00"
);

const loadedAt = performance.now();


/* ==================================================
   RELATIONSHIP TIMER
================================================== */

function updateTimer() {

    const now = simulationMode && localPreview

        ? new Date(
            simStart +
            Math.floor(
                (performance.now() - loadedAt) / 1000
            ) * 1000
        )

        : new Date();


    const diff = now - startDate;


    /* DAYS */

    document.getElementById("days").innerText =
        Math.floor(diff / 86400000);


    /* HOURS */

    document.getElementById("hours").innerText =
        Math.floor((diff / 3600000) % 24);


    /* MINUTES */

    document.getElementById("minutes").innerText =
        Math.floor((diff / 60000) % 60);


    /* SECONDS */

    document.getElementById("seconds").innerText =
        Math.floor((diff / 1000) % 60);


    /* WIB CLOCK */

    document.getElementById("wibClock").innerText =
        now.toLocaleTimeString("en-US", {

            timeZone: "Asia/Jakarta",
            hourCycle: "h23"

        }) + " WIB";


    /* CURRENT DATE */

    document.getElementById("fullDate").innerText =
        now.toLocaleDateString("en-US", {

            timeZone: "Asia/Jakarta",
            month: "long",
            day: "numeric",
            year: "numeric"

        });


    /* SPECIAL DAY */

    updateSpecialDay(now);

}


setInterval(updateTimer, 250);

updateTimer();

/* ==================================================
   GOLDEN NEBULA
   WEBGL PROCEDURAL SMOKE
================================================== */

(() => {

    const section = document.querySelector(
        ".home-page .memories"
    );

    const canvas = section?.querySelector(".nebula");

    if (!canvas) return;


    /* ==============================================
       01. SETTINGS
    ============================================== */

    const motion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    const FPS = 30;

    const REVEAL_DURATION = 4;

    const MAX_RESOLUTION = 900;


    /* ==============================================
       02. WEBGL INITIALIZATION
    ============================================== */

    const gl = canvas.getContext("webgl", {

        alpha: true,
        premultipliedAlpha: false,
        antialias: false,
        depth: false

    });

    if (!gl) {

        console.warn("WebGL unavailable. Using CSS fallback.");

        return;

    }

    const program = gl.createProgram();


    /* ==============================================
       03. SHADER COMPILER
    ============================================== */

    function attach(type, source) {

        const shader = gl.createShader(type);

        gl.shaderSource(shader, source);

        gl.compileShader(shader);

        if (!gl.getShaderParameter(
            shader,
            gl.COMPILE_STATUS
        )) {

            throw new Error(
                gl.getShaderInfoLog(shader)
            );

        }

        gl.attachShader(program, shader);

        gl.deleteShader(shader);

    }


    try {

        /* ==========================================
           04. VERTEX SHADER
        ========================================== */

        attach(gl.VERTEX_SHADER, `

            attribute vec2 pos;

            void main() {

                gl_Position = vec4(pos, 0.0, 1.0);

            }

        `);


        /* ==========================================
           05. FRAGMENT SHADER
        ========================================== */

        attach(gl.FRAGMENT_SHADER, `

            precision highp float;

            uniform vec2 size;
            uniform float time;
            uniform float reveal;


            /* RANDOM GENERATOR */

            float hash(vec2 p) {

                vec3 q = fract(
                    p.xyx * vec3(.1031,.1030,.0973)
                );

                q += dot(q, q.yzx + 33.33);

                return fract((q.x + q.y) * q.z);

            }


            /* SMOOTH NOISE */

            float noise(vec2 p) {

                vec2 i = floor(p);
                vec2 f = fract(p);

                f = f*f*(3.0-2.0*f);

                vec2 e = vec2(1.0,0.0);

                return mix(

                    mix(
                        hash(i),
                        hash(i+e),
                        f.x
                    ),

                    mix(
                        hash(i+e.yx),
                        hash(i+1.0),
                        f.x
                    ),

                    f.y

                );

            }


            /* ORGANIC CLOUD TEXTURE */

            float cloud(vec2 p) {

                float v = 0.0;
                float a = .5;

                for (int i=0; i<5; i++) {

                    v += a * noise(p);

                    p = mat2(
                        1.6, 1.2,
                        -1.2, 1.6
                    ) * p + 7.3;

                    a *= .5;

                }

                return v;

            }


            /* MAIN NEBULA */

            void main() {

                vec2 uv = gl_FragCoord.xy / size;


                /* LEFT AND RIGHT SIDE */

                float side = step(.5, uv.x);

                float x = min(
                    uv.x,
                    1.0-uv.x
                ) + .34*(1.0-reveal);


                /* KEEP CENTER TRANSPARENT */

                if (x >= .36) {

                    gl_FragColor = vec4(0.0);

                    return;

                }


                /* VERTICAL POSITION */

                float y = mix(
                    1.0-uv.y,
                    uv.y,
                    side
                );


                /* FLOW SPEED */

                float t = time*(.065+.018*side);


                /* CLOUD SCALE */

                vec2 p = vec2(
                    x*5.0,
                    y*4.0
                ) + side*17.0;


                /* FLOW LAYER 1 */

                float a = cloud(

                    p + vec2(-t,t*.55)

                );


                /* FLOW LAYER 2 */

                float b = cloud(

                    p*1.4 + vec2(a*2.0,-t)

                );


                /* FLOW LAYER 3 */

                float n = cloud(

                    p*2.0 +
                    vec2(b,a)*2.6 +
                    t*.4

                );


                /* SMOKE SHAPE */

                float d = abs(

                    y-.56+
                    x*1.32+
                    .46*(a-.5)+
                    .23*(b-.5)

                );


                /* SOFT GOLDEN FOG */

                float veil = exp(-9.0*d);


                /* THIN SILK SMOKE */

                float silk = exp(

                    -65.0*abs(d-.11*n)

                );


                /* GOLD DUST */

                float dust = step(

                    .994,
                    hash(floor(p*95.0))

                ) * (

                    .5+.5*sin(
                        t*24.0+p.y*20.0
                    )

                );


                /* SOFT EDGE */

                float edge = (

                    1.0-smoothstep(.10,.36,x)

                ) *

                smoothstep(0.0,.10,y) *

                (1.0-smoothstep(.80,1.0,y));


                /* OPACITY */

                float alpha = edge * (

                    .34*veil*(.25+n)+
                    .19*silk+
                    .45*dust*exp(-5.0*d)

                );


                /* CHAMPAGNE GOLD COLOR */

                vec3 gold = mix(

                    vec3(.722,.584,.376),

                    vec3(.91,.812,.588),

                    n+.25*silk

                );


                /* FINAL OUTPUT */

                gl_FragColor = vec4(

                    gold,
                    min(alpha,.48)

                );

            }

        `);


        gl.linkProgram(program);

        if (!gl.getProgramParameter(
            program,
            gl.LINK_STATUS
        )) {

            throw new Error(
                gl.getProgramInfoLog(program)
            );

        }

    } catch (error) {

        console.warn("Golden Nebula:", error);

        return;

    }


    /* ==============================================
       06. FULLSCREEN GEOMETRY
    ============================================== */

    gl.useProgram(program);

    gl.bindBuffer(
        gl.ARRAY_BUFFER,
        gl.createBuffer()
    );

    gl.bufferData(

        gl.ARRAY_BUFFER,

        new Float32Array([
            -1, -1,
             3, -1,
            -1,  3
        ]),

        gl.STATIC_DRAW

    );

    const pos = gl.getAttribLocation(
        program,
        "pos"
    );

    gl.enableVertexAttribArray(pos);

    gl.vertexAttribPointer(
        pos,
        2,
        gl.FLOAT,
        false,
        0,
        0
    );


    /* ==============================================
       07. SHADER VARIABLES
    ============================================== */

    const loc = name =>
        gl.getUniformLocation(program, name);

    const size = loc("size");
    const time = loc("time");
    const reveal = loc("reveal");


    /* ==============================================
       08. ANIMATION STATE
    ============================================== */

    let visible = false;

    let frame = 0;
    let last = 0;

    let elapsed = 0;
    let progress = 0;


    /* ==============================================
       09. DRAW NEBULA
    ============================================== */

    function draw() {

        gl.uniform1f(time, elapsed);

        const smoothProgress =
            progress * progress * (3 - 2 * progress);

        gl.uniform1f(reveal, smoothProgress);

        gl.drawArrays(gl.TRIANGLES, 0, 3);

    }


    /* ==============================================
       10. ANIMATION LOOP
    ============================================== */

    let budget = 0;

    function tick(now) {

        frame = requestAnimationFrame(tick);

        const ms = Math.max(
            0,
            Math.min(now - last, 100)
        );

        last = now;

        elapsed += ms / 1000;

        progress = Math.min(
            1,
            progress + ms / (1000 * REVEAL_DURATION)
        );

        const step = 1000 / FPS;

        budget += ms;

        if (budget + 1 < step) return;

        budget -= Math.floor(
            (budget + 1) / step
        ) * step;

        draw();

    }


    /* ==============================================
       11. PERFORMANCE CONTROL
    ============================================== */

    function sync() {

        cancelAnimationFrame(frame);

        if (!visible || document.hidden) return;


        /* REDUCED MOTION */

        if (motion.matches) {

            progress = 1;

            draw();

            return;

        }

        last = performance.now();

        frame = requestAnimationFrame(tick);

    }


    /* ==============================================
       12. RESPONSIVE CANVAS
    ============================================== */

    function resize() {

        const w = canvas.clientWidth;
        const h = canvas.clientHeight;

        const scale = Math.min(

            1,

            MAX_RESOLUTION / Math.max(w, h, 1)

        );

        canvas.width = Math.max(
            1,
            Math.round(w * scale)
        );

        canvas.height = Math.max(
            1,
            Math.round(h * scale)
        );

        gl.viewport(
            0,
            0,
            canvas.width,
            canvas.height
        );

        gl.uniform2f(
            size,
            canvas.width,
            canvas.height
        );

        draw();

    }


    /* ==============================================
       13. INITIALIZATION
    ============================================== */

    resize();

    canvas.classList.add("ready");

    new ResizeObserver(resize).observe(section);


    /* ==============================================
       14. SCROLL DETECTION
    ============================================== */

    const observer = new IntersectionObserver(

        ([entry]) => {

            visible = entry.isIntersecting;

            if (!visible) {

                progress = 0;

                draw();

            }

            sync();

        }

    );

    observer.observe(section);


    /* ==============================================
       15. VISIBILITY CONTROL
    ============================================== */

    motion.addEventListener("change", sync);

    document.addEventListener(
        "visibilitychange",
        sync
    );

})();

const btn = document.getElementById("generateBtn");
const output = document.getElementById("quoteOutput");

btn.addEventListener("click",()=>{

const quote =
quotes[Math.floor(Math.random()*quotes.length)];

typeWriter(quote);

});

function typeWriter(text){

output.innerHTML="";
let i=0;

const typing=setInterval(()=>{

output.innerHTML += text.charAt(i);

i++;

if(i>=text.length){
clearInterval(typing);
}

},40);

}

/* LOGIN POPUP */

const loginBtn =
document.getElementById("loginBtn");

const loginPopup =
document.getElementById("loginPopup");

loginBtn.addEventListener("click",()=>{

loginPopup.classList.add("show");

});

loginPopup.addEventListener("click",(e)=>{

if(e.target===loginPopup){
loginPopup.classList.remove("show");
}

});

/* MAGIC TOUCH */

const magicTouchBtn =
document.getElementById("magicTouchBtn");

magicTouchBtn.addEventListener("click",()=>{

window.location.href = "magic-touch.html";

});

/* MAGIC GARDEN */

const magicGardenBtn =
document.getElementById("magicGardenBtn");

magicGardenBtn.addEventListener("click",()=>{

window.location.href = "magic-garden.html";

});

function getOrdinal(n){

    if(n % 100 >= 11 && n % 100 <= 13)
        return n + "th";

    switch(n % 10){

        case 1: return n + "st";
        case 2: return n + "nd";
        case 3: return n + "rd";
        default: return n + "th";

    }

}

/* ==================================================
   ANNIVERSARY & MONTHVERSARY SYSTEM
================================================== */

function updateSpecialDay(now) {

    const box = document.getElementById("specialDay");


    /* WIB TIMEZONE */

    const wib = new Date(
        now.getTime() + 7 * 3600000
    );

    const year = wib.getUTCFullYear();

    const month = wib.getUTCMonth();

    const day = wib.getUTCDate();


    /* TOTAL MONTHS */

    const months =
        (year - 2025) * 12 + month - 11;


    /* SECONDS SINCE MIDNIGHT */

    const seconds =
        wib.getUTCHours() * 3600 +
        wib.getUTCMinutes() * 60 +
        wib.getUTCSeconds();


    let message = "";


    /* SPECIAL DATE */

    if (day === 28 && months > 0) {


        /* MONTHVERSARY */

        if (month !== 11) {

            message =
                "🌸 " +
                getOrdinal(months) +
                " MONTHVERSARY 🌸";

        }


        /* ANNIVERSARY - START AT 00:00:01 WIB */

        else if (seconds >= 1) {


            /* FIRST ANNIVERSARY */

            if (year === 2026) {

                message =
                    '<strong>One Year of GALAKSI</strong>' +
                    '<em>One journey around the galaxy, a lifetime among the stars.</em>';

            }


            /* NEXT ANNIVERSARIES */

            else {

                message =
                    "✨ " +
                    getOrdinal(year - 2025) +
                    " ANNIVERSARY ✨";

            }

        }

    }


    /* PREVENT ANIMATION FROM RESTARTING */

    if (box.innerHTML !== message) {

        box.innerHTML = message;

    }

}

/* ==================================================
   GALAKSI - CELESTIAL BACKGROUND
================================================== */

(() => {

    const starField = document.querySelector(
        ".home-page .galaxy-background .star-field"
    );

    if (!starField) return;


    /* SETTINGS */

    const isMobile = window.innerWidth <= 768;

    const starCount = isMobile ? 60 : 110;
    const sparkleCount = isMobile ? 6 : 10;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );


    /* RANDOM NUMBER */

    function random(min, max) {

        return Math.random() * (max - min) + min;

    }


    /* RANDOM POSITION */

    function getStarPosition() {

        let x;
        let y;

        do {

            x = random(0, 100);
            y = random(0, 100);

        } while (

            x > (isMobile ? 6 : 27) &&
            x < (isMobile ? 94 : 73) &&
            y > 32 &&
            y < 68

        );

        return { x, y };

    }


    /* CREATE STARS */

    function createStar(type) {

        const star = document.createElement("div");

        const position = getStarPosition();

        const isSparkle = type === "sparkle";

        star.className = isSparkle
            ? "galaxy-sparkle"
            : "galaxy-star";


        /* SIZE */

        const size = isSparkle
            ? random(5, 11)
            : random(.8, 2.2);


        /* POSITION */

        star.style.left = position.x + "%";
        star.style.top = position.y + "%";

        star.style.width = size + "px";
        star.style.height = size + "px";


        /* ANIMATION */

        star.style.setProperty(
            "--duration",
            random(3, 8) + "s"
        );

        star.style.setProperty(
            "--delay",
            random(-8, 0) + "s"
        );


        starField.appendChild(star);

    }


    /* GENERATE SMALL STARS */

    for (let i = 0; i < starCount; i++) {

        createStar("star");

    }


    /* GENERATE SPARKLE STARS */

    for (let i = 0; i < sparkleCount; i++) {

        createStar("sparkle");

    }


    /* SHOOTING STAR */

    function createShootingStar() {

        if (reducedMotion.matches) return;

        const shootingStar = document.createElement("div");

        shootingStar.className = "shooting-star";

        shootingStar.style.top = random(2, 25) + "%";

        shootingStar.style.left = random(45, 100) + "%";

        starField.appendChild(shootingStar);


        shootingStar.addEventListener(
            "animationend",
            () => shootingStar.remove(),
            { once: true }
        );

        setTimeout(() => shootingStar.remove(), 2000);

    }


    /* SHOOTING STAR INTERVAL */

    function scheduleShootingStar() {

        const delay = random(10000, 20000);

        setTimeout(() => {

            if (!document.hidden) {

                createShootingStar();

            }

            scheduleShootingStar();

        }, delay);

    }


    /* FIRST SHOOTING STAR */

    setTimeout(() => {

        if (!document.hidden) {

            createShootingStar();

        }

        scheduleShootingStar();

    }, 5000);


    /* SMOOTH SCROLL TO SECTION 2 */

    const scrollIndicator = document.querySelector(
        ".home-page .scroll-indicator"
    );

    const counting = document.getElementById("counting");

    if (scrollIndicator && counting) {

        scrollIndicator.addEventListener("click", (event) => {

            event.preventDefault();

            counting.scrollIntoView({
                behavior: reducedMotion.matches
                    ? "instant"
                    : "smooth",
                block: "start"
            });

        });

    }

})();

/* ==================================================
   GALAKSI
   FIRST ANNIVERSARY FIREWORKS V2
   CHAMPAGNE GOLD EDITION
================================================== */

;(() => {

    /* ==============================================
       01. INITIALIZATION
    ============================================== */

    const sky = document.querySelector(
        ".home-page .galaxy-background"
    );

    if (
        !sky ||
        sky.querySelector(".gold-fireworks")
    ) return;


    const canvas = document.createElement("canvas");

    canvas.className = "gold-fireworks";

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    sky.appendChild(canvas);


    /* ==============================================
       02. ANNIVERSARY CLOCK
    ============================================== */

    const midnight = Date.parse(
        "2026-12-28T00:00:00+07:00"
    );


    /* HIGH PRECISION CLOCK */

    const clock = () =>

        simulationMode && localPreview

            ? simStart +
              performance.now() -
              loadedAt

            : Date.now();


    /* ==============================================
       03. SETTINGS
    ============================================== */

    const motion = matchMedia(
        "(prefers-reduced-motion: reduce)"
    );


    const rand = (a, b) =>
        a + Math.random() * (b - a);


    /* GOLD PALETTE */

    const gold = [

        "#F5DFA6",
        "#D6B77A",
        "#C99B52"

    ];


    /* ANIMATION VARIABLES */

    let w;
    let h;

    let frame;
    let timer;

    let rockets;

    let next = 3.5;

    let opened = false;


    /* ACTIVE FIREWORKS */

    const shells = [];


    /* ==============================================
       04. RESPONSIVE CANVAS
    ============================================== */

    function resize() {

        w = sky.clientWidth;
        h = sky.clientHeight;


        const d = Math.min(

            window.devicePixelRatio || 1,

            1.5,

            1920 / Math.max(w, h, 1)

        );


        canvas.width = Math.round(w * d);

        canvas.height = Math.round(h * d);


        ctx.setTransform(
            d, 0,
            0, d,
            0, 0
        );

        ctx.lineCap = "round";


        /* OPENING ROCKET CONFIGURATION */

        rockets = [

            /* LEFT ROCKET */

            {

                sx: .08,

                x: .25,

                y: .40,

                bend: .034,

                r: Math.min(
                    .23 * w,
                    .36 * h
                )

            },


            /* RIGHT ROCKET */

            {

                sx: .88,

                x: .805,

                y: .275,

                bend: -.022,

                r: Math.min(
                    .17 * w,
                    .24 * h
                )

            }

        ];

    }


    /* ==============================================
       05. ROCKET TRAJECTORY
    ============================================== */

    function point(r, u) {

        /* NATURAL DECELERATION */

        const f = 1 - (1 - u) ** 1.65;


        return {

            x: w * (

                r.sx +

                (r.x - r.sx) * f +

                4 * r.bend * f * (1 - f)

            ),


            y: h * (

                1 - (1 - r.y) * f

            )

        };

    }


    /* ==============================================
       06. GOLDEN LIGHT
    ============================================== */

    function glow(x, y, r, k) {

        const g = ctx.createRadialGradient(

            x, y, 0,

            x, y, r

        );


        g.addColorStop(
            0,
            "#FFF0C2"
        );

        g.addColorStop(
            .24,
            "#E8BC68"
        );

        g.addColorStop(
            1,
            "rgba(214,155,65,0)"
        );


        ctx.globalAlpha = k;

        ctx.fillStyle = g;

        ctx.fillRect(

            x - r,
            y - r,
            2 * r,
            2 * r

        );

    }


    /* ==============================================
       07. GOLDEN TRAIL
    ============================================== */

    function line(a, b, width, color, alpha) {

        ctx.globalAlpha = Math.min(
            1,
            Math.max(0, alpha)
        );

        ctx.strokeStyle = color;

        ctx.lineWidth = width;


        ctx.beginPath();

        ctx.moveTo(a.x, a.y);

        ctx.lineTo(b.x, b.y);

        ctx.stroke();

    }


    /* ==============================================
       08. ROCKET ANIMATION
    ============================================== */

    function rocket(r, t) {

        /* EXACTLY ONE SECOND */

        const u = Math.min(1, t);


        /* CURRENT ROCKET POSITION */

        let p = point(r, u);


        /* TRAIL DISAPPEARANCE */

        const fade = Math.max(

            0,

            1 - (t - u) * 5

        );


        /* CURVED GOLDEN TRAIL */

        for (let i = 1; i <= 25; i++) {

            const q = point(

                r,

                Math.max(
                    0,
                    u - i * .009
                )

            );


            const k = (1 - i / 26) * fade;


            /* OUTER LIGHT */

            line(

                p,
                q,

                4 * k + .1,

                gold[2],

                .19 * k

            );


            /* INNER LIGHT */

            line(

                p,
                q,

                1.6 * k + .1,

                gold[0],

                k

            );


            p = q;

        }


        /* ROCKET HEAD */

        if (t < 1) {

            const tip = point(r, u);


            glow(

                tip.x,
                tip.y,

                11,

                .75

            );


            glow(

                tip.x,
                tip.y,

                3,

                1

            );

        }

    }


    /* ==============================================
       09. REALISTIC FIREWORK CREATION
    ============================================== */

    function burst(center, r, born, main = false) {

        /* PARTICLE COUNT */

        const n = w < 768

            ? 92

            : main

                ? 210

                : 125;


        const particles = [];


        for (let i = 0; i < n; i++) {


            /* ORGANIC CIRCULAR DISTRIBUTION */

            const a =

                (i + rand(-.38, .38)) *

                2 * Math.PI / n;


            /* OUTER AND INNER PARTICLES */

            const outer = i % 3 !== 0;


            const radius = r * (

                outer

                    ? rand(.89, 1.02)

                    : rand(.28, .86)

            );


            particles.push({


                /* DIRECTION */

                dx: Math.cos(a) * radius,

                dy: Math.sin(a) * radius,


                /* AIR RESISTANCE */

                drag: rand(2.2, 3.3),


                /* INDIVIDUAL LIFETIME */

                life: rand(1.55, 2.9),


                /* GRAVITY */

                fall: rand(.055, .095) * r,


                /* WIND */

                drift: rand(-.04, .06) * r,


                /* PARTICLE THICKNESS */

                width: rand(.65, 1.75),


                /* TWINKLE PHASE */

                phase: rand(0, 6.28),


                /* GOLD COLOR */

                color: gold[i % gold.length]

            });

        }


        shells.push({

            center,

            r,

            born,

            particles

        });

    }


    /* ==============================================
       10. PARTICLE PHYSICS
    ============================================== */

    function position(c, p, t) {


        /* EXPONENTIAL AIR RESISTANCE */

        const f =

            1 - Math.exp(-p.drag * t);


        return {

            x:

                c.x +

                p.dx * f +

                p.drift * t * t * .35,


            y:

                c.y +

                p.dy * f +

                p.fall * t * t

        };

    }


    /* ==============================================
       11. FIREWORK RENDERING
    ============================================== */

    function paint(s, t) {

        const age = t - s.born;

        const c = s.center;


        /* OPENING GOLDEN FLASH */

        if (age < .3) {

            glow(

                c.x,

                c.y,

                s.r * .24 + 8,

                (1 - age / .3) ** 2

            );

        }


        /* DRAW PARTICLES */

        for (const p of s.particles) {

            const u = age / p.life;


            /* IGNORE EXPIRED PARTICLES */

            if (u >= 1) continue;


            /* CURRENT POSITION */

            const head = position(

                c,
                p,
                age

            );


            /* PREVIOUS POSITION */

            const tail = position(

                c,

                p,

                Math.max(
                    0,
                    age - .08 - .1 * u
                )

            );


            /* NATURAL FLICKERING */

            const k =

                (1 - u * u) *

                (

                    .84 +

                    .16 * Math.sin(

                        13 * age + p.phase

                    )

                );


            /* OUTER GOLDEN GLOW */

            line(

                tail,

                head,

                p.width * 3,

                p.color,

                .12 * k

            );


            /* INNER GOLDEN TRAIL */

            line(

                tail,

                head,

                p.width,

                p.color,

                .83 * k

            );


            /* SPARKLING PARTICLE */

            ctx.globalAlpha = k;

            ctx.fillStyle = p.color;


            ctx.beginPath();

            ctx.arc(

                head.x,

                head.y,

                p.width * (1.18 - .52 * u),

                0,

                Math.PI * 2

            );

            ctx.fill();

        }

    }


    /* ==============================================
       12. MAIN ANIMATION CONTROLLER
    ============================================== */

    function run() {

        cancelAnimationFrame(frame);

        clearTimeout(timer);


        ctx.clearRect(0, 0, w, h);


        /* PERFORMANCE CONTROL */

        if (

            document.hidden ||

            motion.matches

        ) return;


        /* SECONDS SINCE ANNIVERSARY MIDNIGHT */

        const t =

            (clock() - midnight) / 1000;


        /* STOP ON DECEMBER 29 */

        if (t >= 86400) return;


        /* WAIT BEFORE MIDNIGHT */

        if (t < -.1) {

            timer = setTimeout(

                run,

                Math.min(

                    60000,

                    (-t - .08) * 1000

                )

            );

            return;

        }


        /* ==========================================
           00:00:00 - ROCKET LAUNCH
        ========================================== */

        if (t >= 0 && t < 1.2) {

            for (const r of rockets) {

                rocket(r, t);

            }

        }


        /* ==========================================
           00:00:01 - DOUBLE EXPLOSION
        ========================================== */

        if (t >= 1 && !opened) {

            opened = true;


            if (t < 3.5) {

                for (const r of rockets) {


                    /* EXACT ROCKET ENDPOINT */

                    const explosionCenter =
                        point(r, 1);


                    burst(

                        explosionCenter,

                        r.r,

                        1,

                        true

                    );

                }

            }

        }


        /* ==========================================
           AMBIENT FIREWORKS
           NO ROCKET
        ========================================== */

        if (t >= next) {


            /* RANDOM LEFT OR RIGHT */

            const x = Math.random() < .5

                ? rand(.17, .23)

                : rand(.77, .83);


            /* DIRECT EXPLOSION */

            burst(

                {

                    x: w * x,

                    y: h * rand(.27, .51)

                },


                Math.min(

                    w * .16,

                    h * .23

                ) * rand(.75, 1),


                t

            );


            /* NEXT EXPLOSION */

            next = t + (

                t < 10

                    ? rand(1.8, 2.6)

                    : rand(4, 8)

            );

        }


        /* ==========================================
           RENDER ACTIVE FIREWORKS
        ========================================== */

        for (let i = shells.length - 1; i >= 0; i--) {

            if (t - shells[i].born >= 3) {

                shells.splice(i, 1);

            } else {

                paint(shells[i], t);

            }

        }


        /* ==========================================
           FRAME OPTIMIZATION
        ========================================== */

        if (t < 1.2 || shells.length) {

            frame = requestAnimationFrame(run);

        } else {

            timer = setTimeout(

                run,

                Math.max(

                    0,

                    Math.min(next, 86400) - t

                ) * 1000

            );

        }

    }


    /* ==============================================
       13. EVENT LISTENERS
    ============================================== */

    resize();


    window.addEventListener(

        "resize",

        () => {

            resize();

            run();

        }

    );


    document.addEventListener(

        "visibilitychange",

        run

    );


    motion.addEventListener(

        "change",

        run

    );


    /* START SYSTEM */

    run();

})();