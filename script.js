/* JS 사용 가능 표시: CSS 애니메이션 분기 */
document.documentElement.classList.add("js");

/* 공통 선택자 */
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const pad = (number) => String(number).padStart(2, "0");

/* 보태니컬 SVG 컴포넌트 (색상: style.css의 --art-* 변수) */
const BotanicalArt = {
    uid: 0,
    n(v) {
        return +v.toFixed(1);
    },
    c(name) {
        return `var(--art-${name})`;
    },
    path(d, fill = "none", extra = "") {
        return `<path d="${d}" fill="${fill}" ${extra}/>`;
    },
    line(d, color, width, opacity = 1) {
        return this.path(d, "none", `style="stroke:${this.c(color)}" stroke-width="${width}" stroke-linecap="round" opacity="${opacity}"`);
    },
    group(x, y, angle, body, scale = 1) {
        return `<g transform="translate(${this.n(x)} ${this.n(y)}) rotate(${this.n(angle)}) scale(${scale})">${body}</g>`;
    },
    gradient(from, to) {
        const id = `art${++this.uid}`;
        return [`url(#${id})`, `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop style="stop-color:${this.c(from)}"/><stop offset="1" style="stop-color:${this.c(to)}"/></linearGradient>`];
    },
    wrap(box, draw) {
        const defs = [];
        const paint = (from, to) => {
            const [url, def] = this.gradient(from, to);
            defs.push(def);
            return url;
        };
        const body = draw(paint);
        return `<svg viewBox="${box}" aria-hidden="true" focusable="false"><defs>${defs.join("")}</defs>${body}</svg>`;
    },

    /* 잎: 외곽, 접힌 면, 주맥과 측맥 */
    leaf(fill, L, W, veins = 5) {
        let body = this.path(`M0 0C${W} ${-L * 0.2} ${W * 1.1} ${-L * 0.7} ${W * 0.1} ${-L}C${-W * 0.7} ${-L * 0.75} ${-W} ${-L * 0.3} 0 0Z`, fill);
        body += this.path(`M0 0C${W} ${-L * 0.2} ${W * 1.1} ${-L * 0.7} ${W * 0.1} ${-L}Q${W * 0.2} ${-L * 0.5} 0 0Z`, this.c("sage-deep"), 'opacity=".18"');
        body += this.line(`M0 0Q${W * 0.18} ${-L * 0.5} ${W * 0.1} ${-L * 0.93}`, "ivory", 0.7, 0.8);
        for (let i = 1; i <= veins; i++) {
            const y = (-L * 0.8 * i) / (veins + 0.5);
            for (const s of [-1, 1]) body += this.line(`M${W * 0.08} ${this.n(y)}q${s * W * 0.3} ${-L * 0.04} ${s * W * 0.6} ${-L * 0.13}`, "ivory", 0.4, 0.55);
        }
        return body;
    },

    sage() {
        return this.wrap("0 0 200 300", (paint) => {
        const fill = paint("sage-light", "sage");
        let body = this.line("M92 296C102 235 112 190 104 130S98 70 106 40", "stem", 2.4);
        [[106, 44, 4, 52, 11], [104, 72, 38, 48, 12], [103, 90, -34, 66, 14], [105, 128, 58, 82, 17], [107, 152, -62, 80, 16], [110, 190, 40, 46, 11], [107, 215, -42, 38, 9]].forEach(([x, y, a, L, W]) => {
            body += this.line(`M${x} ${y + 12}l${a > 0 ? 7 : -7} -10`, "stem", 1.2) + this.group(x + (a > 0 ? 7 : -7), y + 2, a, this.leaf(fill, L, W, 7));
        });
        return body;
    });
    },

    euca() {
        return this.wrap("0 0 200 300", (paint) => {
        const fill = paint("silver-light", "silver");
        let body = this.line("M128 298C112 240 82 200 92 145S122 70 128 24", "stem", 1.8);
        [[128, 30, 8, 17], [118, 54, -58, 23], [112, 82, 62, 27], [100, 112, -72, 30], [92, 150, 68, 32], [88, 184, -66, 30], [98, 224, 56, 27]].forEach(([x, y, a, r]) => {
            const round = this.path(`M0 -6C${r * 1.1} ${-r * 0.3} ${r} ${-r * 1.9} 0 ${-r * 1.9}S${-r * 1.15} ${-r * 0.4} 0 -6Z`, fill, 'opacity=".92"');
            const veins = this.line(`M0 0Q2 ${-r} 0 ${-r * 1.65}M1 ${-r * 0.8}l${r * 0.5} ${-r * 0.3}M1 ${-r * 1.1}l${-r * 0.5} ${-r * 0.3}`, "ivory", 0.6, 0.7);
            body += this.group(x, y, a, this.line("M0 0V-8", "stem", 1) + round + veins);
        });
        return body;
    });
    },

    branch() {
        return this.wrap("0 0 200 300", (paint) => {
        const fill = paint("sage", "sage-deep");
        let body = this.line("M80 296C105 255 88 220 105 180S150 120 146 30M100 192C70 165 52 140 50 92M128 140C150 130 165 112 178 88", "stem", 1.5);
        [[146, 32], [147, 62], [142, 94], [130, 134], [110, 170], [50, 94], [56, 124], [75, 164], [177, 90], [157, 122], [97, 226]].forEach(([x, y], i) => {
            body += this.group(x, y, -40 + (i % 3) * 8, this.leaf(fill, 27, 6, 2)) + this.group(x, y + 6, 46 - (i % 2) * 14, this.leaf(fill, 23, 5, 2));
        });
        return body;
    });
    },

    blossom(x, y, r, petals, fill, turn = 0) {
        let body = "";
        for (let i = 0; i < petals; i++) {
            const w = petals > 7 ? r * 0.2 : r * 0.62;
            body += this.group(x, y, turn + (360 / petals) * i, this.path(`M0 0C${-w} ${-r * 0.4} ${-w} ${-r} 0 ${-r * 0.93}C${w} ${-r * 1.08} ${w} ${-r * 0.4} 0 0Z`, fill, `style="stroke:${this.c("beige")}" stroke-width=".5"`) + this.line(`M0 -2V${-r * 0.65}`, "beige", 0.4));
        }
        for (let i = 0; i < 9; i++) body += `<circle cx="${this.n(x + Math.cos(i * 2.4) * i * r * 0.025)}" cy="${this.n(y + Math.sin(i * 2.4) * i * r * 0.025)}" r="${this.n(r * 0.065)}" style="fill:${this.c("gold")}"/>`;
        return body;
    },

    /* 안개꽃: 가지 끝마다 작은 꽃송이 */
    gypsophila() {
        return this.wrap("0 0 200 300", () => {
        let body = this.line("M100 298Q96 220 102 170", "stem", 1.6);
        [[30, 90], [52, 48], [78, 100], [96, 22], [118, 72], [142, 34], [156, 100], [172, 66], [60, 140], [140, 145]].forEach(([x, y], i) => {
            body += this.line(`M102 ${170 + (i % 3) * 14}Q${(x + 102) / 2} ${y + 62} ${x} ${y}`, "stem", 0.8);
            [[0, 0], [-13, 14], [12, 11]].forEach(([dx, dy], k) => {
                if (k) body += this.line(`M${x} ${y + 24}Q${x + dx} ${y + dy + 10} ${x + dx} ${y + dy}`, "stem", 0.5);
                body += this.blossom(x + dx, y + dy, 7 - k, 5, this.c(k === 2 ? "cream" : "ivory"), i * 17);
            });
        });
        return body;
    });
    },

    pressed() {
        return this.wrap("0 0 200 200", (paint) => {
        const cream = paint("ivory", "cream");
        const green = paint("sage-light", "sage-deep");
        let body = this.line("M104 196Q96 130 62 66M98 196Q106 120 138 52M101 196Q92 140 122 112M97 190Q80 140 40 122", "stem", 1);
        body += this.group(100, 166, -52, this.leaf(green, 38, 9, 3)) + this.group(100, 150, 48, this.leaf(green, 34, 8, 3)) + this.group(88, 128, -26, this.leaf(green, 24, 5, 2));
        return body + this.blossom(62, 64, 34, 5, cream, 12) + this.blossom(138, 52, 30, 14, this.c("ivory")) + this.blossom(123, 112, 25, 5, cream, 40) + this.blossom(41, 121, 17, 11, this.c("cream")) + this.blossom(99, 38, 11, 5, cream);
    });
    },

    /* 꽃잎 한 장 (파티클에도 사용) */
    petalShape(paint) {
        const fill = paint("rose", "ivory");
        return this.path("M4 46C-30 24-42-22-18-42Q-6-50 2-40Q16-52 30-34C42-10 28 26 4 46Z", fill) +
            this.path("M4 46C28 26 42-10 30-34C22-8 20 18 4 46Z", this.c("cream"), 'opacity=".7"') +
            this.line("M4 44Q-14 8-12-30M4 44Q4 4 2-30M4 44Q20 14 20-22", "beige", 0.6, 0.6);
    },
    petal() {
        return this.wrap("-42 -52 84 100", (paint) => this.petalShape(paint));
    },
    petals() {
        return this.wrap("0 0 200 200", (paint) =>
        [[52, 50, -35, 0.8], [128, 38, 62, 0.55], [150, 118, -100, 0.7], [62, 138, 130, 0.62], [112, 170, 20, 0.4]].map(([x, y, a, s]) => this.group(x, y, a, this.petalShape(paint), s)).join(""));
    },

    sageLeaf() {
        return this.wrap("-18 -72 36 76", (paint) => this.leaf(paint("sage-light", "sage"), 68, 13, 6));
    },
    eucaLeaf() {
        return this.wrap("-24 -50 48 56", (paint) => this.path("M0 -6C24 -12 24 -46 0 -46S-25 -12 0 -6Z", paint("silver-light", "silver")) + this.line("M0 5V-40M0 -20l10 -7M0 -28l-10 -7", "ivory", 0.9, 0.8));
    },
    ivoryPetal() {
        return this.wrap("-42 -52 84 100", (paint) => this.path("M4 46C-30 24-42-22-18-42Q-6-50 2-40Q16-52 30-34C42-10 28 26 4 46Z", paint("ivory", "cream"), `style="stroke:${this.c("beige")}" stroke-width="1"`) + this.line("M4 44Q-14 8-12-30M4 44Q4 4 2-30M4 44Q20 14 20-22", "beige", 1, 0.55));
    },
    babyBreath() {
        return this.wrap("0 0 80 90", () => this.line("M40 88Q38 60 22 30M39 66Q50 46 62 30M38 56Q40 34 42 16", "stem", 1.2) + this.blossom(22, 28, 13, 5, this.c("ivory")) + this.blossom(62, 29, 11, 5, this.c("cream"), 20) + this.blossom(42, 14, 12, 5, this.c("ivory"), 40));
    },
    sparkle() {
        return this.wrap("-10 -10 20 20", () => this.path("M0 -10Q1 -1 10 0Q1 1 0 10Q-1 1 -10 0Q-1 -1 0 -10Z", this.c("gold")));
    },
    ribbon() {
        return this.wrap("0 0 200 200", (paint) => {
        const light = paint("ivory", "champagne");
        const deep = paint("champagne", "beige");
        let body = this.path("M92 70C80 110 46 128 52 186L68 172L82 190C74 138 108 118 106 76Z", deep);
        body += this.path("M108 70C116 116 160 126 150 188L136 172L120 184C132 140 94 120 96 76Z", light);
        body += this.path("M96 66C68 26 20 24 18 58S60 98 96 76Z", light) + this.path("M104 66C132 26 180 24 182 58S140 98 104 76Z", deep);
        body += this.path("M90 68C70 50 40 44 38 60S66 78 90 74Z", this.c("beige"), 'opacity=".55"') + this.path("M110 68C130 50 160 44 162 60S134 78 110 74Z", this.c("beige"), 'opacity=".55"');
        body += this.line("M90 62C68 36 36 30 26 50M110 62C132 36 164 30 174 50M94 86C88 116 62 132 62 170M106 86C112 118 148 130 142 170", "ivory", 2.4, 0.75);
        return body + this.path("M89 60Q100 54 111 60Q115 72 110 82Q100 87 90 82Q85 70 89 60Z", light, `style="stroke:${this.c("beige")}"`);
    });
    },
};

const DecoModule = {
    init() {
        document.querySelectorAll("[data-art]").forEach((element) => {
            element.innerHTML = BotanicalArt[element.dataset.art]();
        });
    },
};

/* 카운트다운 드럼 */
const DrumModule = {
    init() {
        $$("[data-drum]").forEach((element) => {
            element.innerHTML = [..."0123456789"].map((number) => `<i>${number}</i>`).join("");
        });
    },
};

/* 인트로 */
const IntroModule = {
    done: false,
    init() {
        this.intro = $("#intro");
        if (!this.intro) return;
        scrollTo(0, 0);
        document.body.classList.add("lock");
        this.intro.querySelector(".env").onclick = () => this.open();
        this.intro.querySelector(".skip").onclick = () => this.enter();
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") this.enter();
        });
        setTimeout(() => this.open(), 1200);
    },
    open() {
        if (this.done || this.intro.classList.contains("open")) return;
        this.intro.classList.add("open");
        this.timer = setTimeout(() => this.enter(), 4200);
    },
    enter() {
        if (this.done) return;
        this.done = true;
        clearTimeout(this.timer);
        this.intro.classList.add("leave");
        document.body.classList.remove("lock");
        setTimeout(() => this.intro.remove(), 1200);
    },
};

/* 알림과 복사 */
const ShareModule = {
    timer: null,
    init() {
        $$("[data-copy]").forEach((button) => {
            button.onclick = () => this.copy(button.dataset.copy);
        });
        $("#copy-link").onclick = () => this.copy(location.href);
        $("#share").onclick = async () => {
            if (!navigator.share) return this.copy(location.href);
            try {
                await navigator.share({ title: document.title, url: location.href });
            } catch {}
        };
    },
    toast(text) {
        const element = $("#toast");
        element.textContent = text;
        element.classList.add("show");
        clearTimeout(this.timer);
        this.timer = setTimeout(() => element.classList.remove("show"), 1800);
    },
    async copy(value) {
        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(value);
            } else {
                const input = document.createElement("textarea");
                input.value = value;
                input.style.cssText = "position:fixed;opacity:0";
                document.body.append(input);
                input.select();
                const copied = document.execCommand("copy");
                input.remove();
                if (!copied) throw new Error("copy failed");
            }
            this.toast("복사되었습니다.");
        } catch {
            this.toast("복사할 수 없어요: " + value);
        }
    },
};

/* 메뉴와 화면 이동 */
const MenuModule = {
    icon(id) {
        return `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
    },
    setMenu(open) {
        $(".panel").classList.toggle("open", open);
        $("#toggle").setAttribute("aria-expanded", String(open));
        $("#toggle").setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
        $("#toggle").innerHTML = this.icon(open ? "ico-close" : "i4");
    },
    init() {
        document.addEventListener("click", (event) => {
            if (!event.composedPath().includes($("nav"))) this.setMenu(false);
        });
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") this.setMenu(false);
        });
        $("#toggle").onclick = () => this.setMenu(!$(".panel").classList.contains("open"));
        $$("[data-go]").forEach((button) => {
            button.onclick = () => {
                document.getElementById(button.dataset.go).scrollIntoView({ behavior: "smooth" });
                this.setMenu(false);
            };
        });
    },
};

/* 배경음악 */
const AudioModule = {
    init() {
        this.audio = new Audio("audio/bgm.wav");
        this.audio.loop = true;
        this.audio.preload = "none";
        const button = $("#sound");
        const update = (on) => {
            button.innerHTML = MenuModule.icon(on ? "ico-on" : "i3");
            button.setAttribute("aria-pressed", String(on));
            button.setAttribute("aria-label", on ? "배경음악 끄기" : "배경음악 켜기");
        };
        button.onclick = async () => {
            if (!this.audio.paused) {
                this.audio.pause();
                update(false);
                return;
            }
            try {
                await this.audio.play();
                update(true);
            } catch {
                ShareModule.toast("음악 파일을 재생할 수 없습니다.");
            }
        };
    },
};

/* 캘린더 다운로드 */
const CalendarModule = {
    init() {
        const button = $("#ics");
        const countdown = $(".countdown");
        if (!button || !countdown) return;

        button.onclick = () => {
            const start = new Date(countdown.dataset.date);
            if (Number.isNaN(start.getTime())) {
                ShareModule.toast("예식 날짜를 확인해 주세요.");
                return;
            }

            const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
            const toICSDate = (date) =>
                date
                    .toISOString()
                    .replace(/[-:]/g, "")
                    .replace(/\.\d{3}Z$/, "Z");
            const escapeICS = (value) => value.replace(/\\/g, "\\\\").replace(/,/g, "\\,").replace(/;/g, "\\;").replace(/\n/g, "\\n");

            const text = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedding Invitation//KO", "CALSCALE:GREGORIAN", "BEGIN:VEVENT", `UID:wedding-${toICSDate(start)}`, `DTSTAMP:${toICSDate(new Date())}`, `DTSTART:${toICSDate(start)}`, `DTEND:${toICSDate(end)}`, `SUMMARY:${escapeICS("배민성 ♥ 지민주 결혼식")}`, `LOCATION:${escapeICS("공간더그린 아트포레 A동 408호")}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");

            const url = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" }));
            const link = document.createElement("a");
            link.href = url;
            link.download = "wedding.ics";
            document.body.append(link);
            link.click();
            link.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        };
    },
};

/* 갤러리 라이트박스 */
const GalleryModule = {
    current: 0,
    startX: 0,
    init() {
        this.photos = $$(".gallery img");
        this.box = $("#box");
        $("#thumbs").innerHTML = this.photos.map((photo, index) => `<button data-thumb="${index}" aria-label="사진 ${index + 1}"><img src="${photo.src}" alt=""></button>`).join("");
        $$("[data-thumb]").forEach((button) => (button.onclick = () => this.show(+button.dataset.thumb)));
        $$("[data-photo]").forEach((button) => {
            button.onclick = () => {
                this.show(+button.dataset.photo);
                this.box.showModal();
                document.body.classList.add("lock");
            };
        });
        this.box.onclose = () => document.body.classList.remove("lock");
        $("#close").onclick = () => this.box.close();
        $("#prev").onclick = () => this.show(this.current - 1);
        $("#next").onclick = () => this.show(this.current + 1);
        this.box.onkeydown = (event) => {
            if (event.key === "ArrowLeft") this.show(this.current - 1);
            if (event.key === "ArrowRight") this.show(this.current + 1);
        };
        this.drag(this.box.querySelector("img"));
    },
    drag(image) {
        // 포인터 이벤트 하나로 터치 스와이프와 마우스 드래그를 처리
        let distance = 0;
        let active = false;
        const end = (move) => {
            if (!active) return;
            active = false;
            image.classList.remove("dragging");
            image.style.transform = "";
            if (move && Math.abs(distance) > 50) this.show(this.current + (distance < 0 ? 1 : -1));
        };
        image.draggable = false;
        image.onpointerdown = (event) => {
            if (event.button !== 0 || !event.isPrimary) return;
            active = true;
            distance = 0;
            this.startX = event.clientX;
            image.setPointerCapture(event.pointerId);
            image.classList.add("dragging");
        };
        image.onpointermove = (event) => {
            if (!active) return;
            distance = event.clientX - this.startX;
            image.style.transform = `translateX(${distance}px)`;
        };
        image.onpointerup = () => end(true);
        image.onpointercancel = () => end(false);
    },
    show(index) {
        this.current = (index + this.photos.length) % this.photos.length;
        const image = this.box.querySelector("img");
        image.src = this.photos[this.current].src;
        image.alt = this.photos[this.current].alt;
        $$("[data-thumb]").forEach((button, buttonIndex) => button.classList.toggle("on", buttonIndex === this.current));
        this.box.querySelector("span").textContent = `${this.current + 1} / ${this.photos.length}`;
    },
};

/* 스크롤 등장과 현재 메뉴 */
const ScrollModule = {
    init() {
        const revealObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add("in"));
            },
            { threshold: 0.08 }
        );
        $$(".reveal").forEach((element) => revealObserver.observe(element));

        const menuObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const currentId = entry.target.id || "top";
                    $$("[data-go]").forEach((button) => {
                        const active = button.dataset.go === currentId;
                        button.classList.toggle("active", active);
                        if (active) button.setAttribute("aria-current", "location");
                        else button.removeAttribute("aria-current");
                    });
                });
            },
            { rootMargin: "-30% 0px -65%" }
        );
        $$(".cover, main > .section, main > .snap").forEach((element) => menuObserver.observe(element));
    },
};

/* 카운트다운 */
const CountdownModule = {
    init() {
        const countdown = $(".countdown");
        const weddingDate = new Date(countdown.dataset.date);
        const tick = () => {
            const remaining = weddingDate - Date.now();
            if (remaining <= 0) {
                countdown.textContent = "소중한 축복에 감사드립니다";
                clearInterval(this.loop);
                return;
            }
            const values = {
                days: String(Math.floor(remaining / 864e5)).padStart(3, "0"),
                hours: pad(Math.floor(remaining / 36e5) % 24),
                minutes: pad(Math.floor(remaining / 6e4) % 60),
                seconds: pad(Math.floor(remaining / 1e3) % 60),
            };
            for (const key in values) {
                $$(`[data-drum="${key}"]`).forEach((element, index) => element.style.setProperty("--n", values[key][index]));
            }
        };
        this.loop = setInterval(tick, 1000);
        tick();
    },
};

/* 파티클: 식물은 낙하·회전, 골드는 제자리에서 반짝임 */
const ParticleModule = {
    kinds: { sageLeaf: [9, 24], eucaLeaf: [13, 16], ivoryPetal: [13, 16], babyBreath: [19, 22] },
    bag: [],
    init() {
        this.container = $("#petals");
        if (!this.container) return;
        this.timer = setInterval(() => this.create(), 1500);
        document.addEventListener("visibilitychange", () => {
            if (document.hidden) this.container.replaceChildren();
        });
    },
    next() {
        // 네 종류를 섞어 한 번씩 사용해 같은 모양의 반복을 줄임
        if (!this.bag.length) this.bag = Object.keys(this.kinds).sort(() => Math.random() - 0.5);
        return this.bag.pop();
    },
    create() {
        if (document.hidden) return;
        if (Math.random() < 0.6 && this.container.querySelectorAll(".spark").length < 5) this.twinkle();
        if (this.container.querySelectorAll(".fall").length >= 8) return;

        const kind = this.next();
        const [width, height] = this.kinds[kind];
        const scale = 0.75 + Math.random() * 0.45;
        const drift = Math.random() * 90 - 45;
        const spin = (Math.random() < 0.5 ? -1 : 1) * (120 + Math.random() * 240);
        const element = this.add("fall", kind, width * scale, height * scale, Math.random() * 100, -40);
        element.style.opacity = 0.4 + Math.random() * 0.35;
        element.animate(
            [
                { transform: "translate3d(0,0,0) rotate(0deg)" },
                { transform: `translate3d(${drift}px,38vh,0) rotate(${spin * 0.35}deg) rotateY(60deg)` },
                { transform: `translate3d(${-drift * 0.4}px,76vh,0) rotate(${spin * 0.7}deg) rotateY(0deg)` },
                { transform: `translate3d(${drift * 0.6}px,112vh,0) rotate(${spin}deg) rotateY(40deg)` },
            ],
            { duration: 14000 + Math.random() * 7000, easing: "linear", fill: "forwards" }
        ).onfinish = () => element.remove();
    },
    twinkle() {
        const size = 5 + Math.random() * 6;
        const element = this.add("spark", "sparkle", size, size, Math.random() * 100, Math.random() * innerHeight);
        element.animate(
            [
                { opacity: 0, transform: "scale(.3)" },
                { opacity: 0.85, transform: "scale(1) rotate(30deg)" },
                { opacity: 0, transform: "scale(.3) rotate(60deg)" },
            ],
            { duration: 2400 + Math.random() * 1800, easing: "ease-in-out", fill: "both" }
        ).onfinish = () => element.remove();
    },
    add(type, art, width, height, left, top) {
        const element = document.createElement("i");
        element.className = `particle ${type}`;
        element.innerHTML = BotanicalArt[art]();
        element.style.cssText = `left:${left}vw;top:${top}px;width:${width}px;height:${height}px`;
        this.container.append(element);
        return element;
    },
};

/* 앱 초기화 */
const App = {
    init() {
        DecoModule.init();
        DrumModule.init();
        IntroModule.init();
        ShareModule.init();
        MenuModule.init();
        AudioModule.init();
        CalendarModule.init();
        GalleryModule.init();
        ScrollModule.init();
        CountdownModule.init();
        ParticleModule.init();
    },
};

App.init();