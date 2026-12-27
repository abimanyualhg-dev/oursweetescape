/* ==================================================
   OUR FIRST ORBIT
   GALAKSI - OPTIMIZED EDITION
   12 MONTHS | 23 PHOTOGRAPHS
================================================== */

;(() => {


    /* ==============================================
       01. INITIALIZATION
    ============================================== */

    const $ = id => document.getElementById(id);

    const album = $("orbitAlbum");

    if (!album) return;


    const stage = $("orbitStage");

    const prev = $("orbitPrev");

    const next = $("orbitNext");


    const motion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );


    /* ==============================================
       02. MONTHLY MEMORIES
    ============================================== */

    const months = [


        /* JANUARY */

        [
            "January",

            ["jan1"],

            "A little cake to celebrate our very first 28th."
        ],


        /* FEBRUARY */

        [
            "February",

            ["feb1", "feb2"],

            "Pizza, tiramisu, and our little ways of saying love."
        ],


        /* MARCH */

        [
            "March",

            ["mar1", "mar2"],

            "From mirror selfies to airport memories, finally side by side."
        ],


        /* APRIL */

        [
            "April",

            ["apr1", "apr2"],

            "A birthday, a standee, and a little less distance between us."
        ],


        /* MAY */

        [
            "May",

            ["mei1", "mei2"],

            "Side by side, sharing sushi and stories over dinner."
        ],


        /* JUNE */

        [
            "June",

            ["jun1", "jun2"],

            "Two different places, little glimpses into our everyday lives."
        ],


        /* JULY */

        [
            "July",

            ["jul1", "jul2"],

            "Sharing our days, one photograph at a time."
        ],


        /* AUGUST */

        [
            "August",

            ["aug1", "aug2"],

            "Dimsum and McDonald’s, our kind of long-distance date."
        ],


        /* SEPTEMBER */

        [
            "September",

            ["sep1", "sep2"],

            "No screens, no distance. Just us."
        ],


        /* OCTOBER */

        [
            "October",

            ["okt1", "okt2"],

            "Sushi Tei, evening lights, and a little more time with you."
        ],


        /* NOVEMBER */

        [
            "November",

            ["nov1", "nov2"],

            "Different professions, different uniforms, still my favorite partner."
        ],


        /* DECEMBER */

        [
            "December",

            ["des1", "des2"],

            "Our university colors, our degrees, and a thousand reasons to be proud of us."
        ]

    ];


    /* ==============================================
       03. TOGETHER MONTHS
    ============================================== */

    const together = new Set([

        3,  // March
        5,  // May
        9,  // September
        10, // October
        11, // November
        12  // December

    ]);


    /* ==============================================
       04. ALBUM VARIABLES
    ============================================== */

    const cache = new Map();

    let current = -1;

    let busy = false;

    let session = 0;

    let touch = null;


    /* ==============================================
       05. IMAGE OPTIMIZATION
    ============================================== */

    async function prepare(name) {

        const url =

            "assetorbit/" + name + ".jpeg";


        /* TARGET RESOLUTION */

        const width =

            window.innerWidth <= 850

                ? 640

                : 960;


        try {


            /* IMAGEBITMAP OPTIMIZATION */

            if (

                window.createImageBitmap &&

                location.protocol !== "file:"

            ) {

                const response = await fetch(url);


                if (!response.ok) {

                    throw new Error(url);

                }


                const blob = await response.blob();


                const bitmap = await createImageBitmap(

                    blob,

                    {

                        resizeWidth: width,

                        resizeQuality: "high"

                    }

                );


                /* CREATE OPTIMIZED CANVAS */

                const canvas =
                    document.createElement("canvas");


                canvas.width = bitmap.width;

                canvas.height = bitmap.height;


                const ctx = canvas.getContext("2d");


                ctx.drawImage(bitmap, 0, 0);


                /* RELEASE ORIGINAL BITMAP */

                bitmap.close();


                return canvas;

            }


        } catch (error) {

            console.warn(

                "Using original image:",

                url

            );

        }


        /* FALLBACK FOR UNSUPPORTED BROWSERS */

        const img = new Image();

        img.decoding = "async";

        img.draggable = false;

        img.src = url;


        try {

            await img.decode();

            return img;

        } catch {

            console.warn(

                "Missing photo:",

                url

            );

            return null;

        }

    }


    /* ==============================================
       06. SMART IMAGE CACHE
    ============================================== */

    function load(i) {

        if (!cache.has(i)) {

            const images = Promise.all(

                months[i][1].map(prepare)

            );

            cache.set(i, images);

        }


        return cache.get(i);

    }


    /* ==============================================
       07. DISPLAY MONTH
    ============================================== */

    async function show(i) {


        /* PREVENT INVALID NAVIGATION */

        if (

            !album.open ||

            busy ||

            i < 0 ||

            i >= months.length

        ) return;


        busy = true;


        const token = session;


        stage.setAttribute(

            "aria-busy",

            "true"

        );


        /* WAIT UNTIL PHOTOS ARE READY */

        const photos = await load(i);


        if (

            token !== session ||

            !album.open

        ) return;


        /* PREVIOUS SLIDE */

        const old = stage.firstElementChild;


        /* SMOOTH FADE OUT */

        if (old && !motion.matches) {

            await old.animate(

                [

                    { opacity: 1 },

                    { opacity: 0 }

                ],

                {

                    duration: 230,

                    easing: "ease-out",

                    fill: "forwards"

                }

            ).finished.catch(() => {});

        }


        if (

            token !== session ||

            !album.open

        ) return;


        /* MONTH DATA */

        const [month, , caption] = months[i];


        /* MONTH CATEGORY */

        const title = together.has(i + 1)

            ? "Together"

            : "Under the Same Sky";


        /* CREATE SLIDE */

        const slide = document.createElement(
            "article"
        );

        slide.className = "orbit-slide";


        /* CREATE LAYOUT */

        slide.innerHTML = `

            <div class="orbit-photos${
                photos.length === 1 ? " single" : ""
            }"></div>


            <div class="orbit-copy">

                <h2>${month} 2026</h2>

                <p>${title}</p>

                <em>${caption}</em>

            </div>

        `;


        /* ==========================================
           POLAROID GENERATOR
        ========================================== */

        photos.forEach((photo, n) => {

            const card = document.createElement(
                "figure"
            );


            if (photo) {

                photo.setAttribute(
                    "role",
                    "img"
                );


                photo.setAttribute(

                    "aria-label",

                    month +
                    " 2026, memory " +
                    (n + 1)

                );


                card.append(photo);

            }


            /* MISSING PHOTO */

            else {

                card.classList.add(
                    "photo-missing"
                );

                card.textContent =
                    "Photo unavailable";

            }


            slide.firstElementChild.append(card);

        });


        /* DISPLAY NEW SLIDE */

        stage.replaceChildren(slide);


        current = i;


        /* NAVIGATION LIMITS */

        prev.disabled = i === 0;

        next.disabled = i === months.length - 1;


        /* PAGE INDICATOR */

        $("orbitCount").textContent =

            String(i + 1).padStart(2, "0") +

            " / 12";


        stage.setAttribute(

            "aria-busy",

            "false"

        );


        busy = false;


        /* ==========================================
           MEMORY MANAGEMENT
        ========================================== */

        for (const key of cache.keys()) {

            if (Math.abs(key - i) > 1) {

                cache.delete(key);

            }

        }


        /* ==========================================
           PRELOAD AFTER PHOTO ANIMATION
        ========================================== */

        setTimeout(() => {

            if (

                token !== session ||

                current !== i ||

                !album.open ||

                busy

            ) return;


            /* NEXT MONTH */

            if (i + 1 < months.length) {

                load(i + 1);

            }


            /* PREVIOUS MONTH */

            if (i > 0) {

                load(i - 1);

            }


        }, 1550);

    }


    /* ==============================================
       08. OPEN ALBUM
    ============================================== */

    $("orbitBtn").onclick = () => {

        if (album.open) return;


        session++;


        album.showModal();

        album.scrollTop = 0;


        stage.textContent =
            "Loading memories…";


        show(0);

    };


    /* ==============================================
       09. CLOSE ALBUM
    ============================================== */

    $("orbitClose").onclick = () => {

        album.close();

    };


    album.onclose = () => {

        session++;

        busy = false;

        current = -1;

        touch = null;


        /* REMOVE SLIDES */

        stage.replaceChildren();


        /* RELEASE CACHE */

        cache.clear();


        $("orbitBtn").focus({

            preventScroll: true

        });

    };


    /* ==============================================
       10. NAVIGATION
    ============================================== */

    prev.onclick = () => {

        show(current - 1);

    };


    next.onclick = () => {

        show(current + 1);

    };


    /* ==============================================
       11. KEYBOARD NAVIGATION
    ============================================== */

    album.onkeydown = event => {

        if (event.repeat) return;


        if (event.key === "ArrowRight") {

            show(current + 1);

        }


        if (event.key === "ArrowLeft") {

            show(current - 1);

        }

    };


    /* ==============================================
       12. MOBILE SWIPE
    ============================================== */

    stage.ontouchstart = event => {

        touch = event.touches.length === 1

            ? event.touches[0]

            : null;

    };


    stage.ontouchcancel = () => {

        touch = null;

    };


    stage.ontouchend = event => {

        if (!touch) return;


        const dx =

            event.changedTouches[0].clientX -

            touch.clientX;


        const dy =

            event.changedTouches[0].clientY -

            touch.clientY;


        touch = null;


        if (

            Math.abs(dx) > 50 &&

            Math.abs(dx) > 1.5 * Math.abs(dy)

        ) {

            show(

                current + (dx < 0 ? 1 : -1)

            );

        }

    };

})();