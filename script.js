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

    /* 장식 공통: 가는 선과 옅은 채움 */
    stroke(d, color = "sage-deep") {
        return this.path(d, "none", `style="stroke:${this.c(color)}" stroke-width="1" stroke-linecap="round"`);
    },
    shape(d, color, opacity = 0.28, outline = "sage-deep") {
        return this.path(d, this.c(color), `fill-opacity="${opacity}"`) + this.stroke(d, outline);
    },
    sprig(stem, leaves, d, color) {
        return this.wrap("0 0 200 300", () => this.stroke(stem) + leaves.map(([x, y, a, s]) => this.group(x, y, a, this.shape(d, color) + this.stroke("M0 -3V-34"), s)).join(""));
    },
    sage() {
        const leaf = "M0 0C16 -14 14 -42 0 -62C-14 -42 -16 -14 0 0Z";
        return this.sprig("M96 292C110 220 92 150 104 66", [[104, 68, 4, 1], [101, 104, 44, 0.9], [99, 138, -42, 1], [101, 176, 48, 0.85], [102, 212, -46, 0.75]], leaf, "sage");
    },
    euca() {
        const leaf = "M0 -5C24 -10 24 -46 0 -46S-24 -10 0 -5Z";
        return this.sprig("M120 294C96 230 80 170 96 118S122 60 122 40", [[122, 42, 8, 0.6], [112, 78, -62, 0.75], [113, 80, 64, 0.8], [92, 134, -70, 0.9], [89, 168, 66, 0.95], [90, 214, -60, 0.85]], leaf, "silver");
    },
    branch() {
        const leaf = "M0 0C9 -10 8 -28 0 -40C-8 -28 -9 -10 0 0Z";
        return this.sprig("M90 294C104 220 86 150 118 46M98 180Q68 150 62 104", [[118, 48, 14, 1], [108, 80, -40, 1], [106, 96, 46, 1], [97, 132, -44, 0.9], [96, 158, 48, 0.9], [62, 106, -8, 0.9], [72, 140, -52, 0.8]], leaf, "sage");
    },
    flower(x, y, r) {
        const petal = `M0 0C${-r * 0.7} ${-r * 0.35} ${-r * 0.55} ${-r} 0 ${-r * 0.9}C${r * 0.55} ${-r} ${r * 0.7} ${-r * 0.35} 0 0Z`;
        return [0, 72, 144, 216, 288].map((a) => this.group(x, y, a, this.shape(petal, "champagne", 0.4, "beige"))).join("") + `<circle cx="${x}" cy="${y}" r="${r * 0.14}" style="fill:${this.c("gold")}"/>`;
    },
    gypsophila() {
        const tips = [[46, 92], [70, 46], [104, 24], [138, 58], [162, 102], [84, 110], [126, 118]];
        return this.wrap("0 0 200 300", () => this.stroke("M100 294Q96 220 102 170") + tips.map(([x, y]) => this.stroke(`M102 172Q${(x + 102) / 2} ${y + 50} ${x} ${y}`) + this.flower(x, y, 9)).join(""));
    },
    pressed() {
        return this.wrap("0 0 200 200", () => this.stroke("M100 194Q96 130 66 72M100 194Q108 120 140 58M100 194Q108 152 122 126M100 164Q76 158 66 136Q90 138 100 164") + this.flower(66, 70, 28) + this.flower(141, 56, 21) + this.flower(123, 122, 15));
    },
    petals() {
        const petal = "M0 24C-24 8 -22 -22 0 -18C22 -22 24 8 0 24Z";
        return this.wrap("0 0 200 200", () => [[52, 50, -35, 1], [138, 46, 62, 0.7], [146, 130, -100, 0.85], [62, 140, 130, 0.6]].map(([x, y, a, s]) => this.group(x, y, a, this.shape(petal, "champagne", 0.4, "beige"), s)).join(""));
    },
    ivoryPetal() {
        return this.wrap("-42 -52 84 100", (paint) => this.path("M4 46C-30 24-42-22-18-42Q-6-50 2-40Q16-52 30-34C42-10 28 26 4 46Z", paint("ivory", "cream"), `style="stroke:${this.c("beige")}" stroke-width="1"`) + this.line("M4 44Q-14 8-12-30M4 44Q4 4 2-30M4 44Q20 14 20-22", "beige", 1, 0.55));
    },
    couple() {
        // 신랑·신부: 가는 선과 옅은 채움
        const line = `style="stroke:${this.c("sage-deep")}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"`;
        const draw = (d, fill = "none") => this.path(d, fill, line);
        const face = (x) => draw(`M${x - 8} 51q2.5 -3 5 0M${x + 3} 51q2.5 -3 5 0M${x - 4} 59q4 4 8 0`) +
            `<circle cx="${x - 10}" cy="57" r="3" style="fill:${this.c("rose")}" opacity=".6"/><circle cx="${x + 10}" cy="57" r="3" style="fill:${this.c("rose")}" opacity=".6"/>`;
        return this.wrap("0 0 200 150", () =>
            draw("M128 30C160 36 164 80 176 118Q158 122 150 108", this.c("cream")) +
            draw("M52 144C50 108 56 80 74 76C94 80 98 108 98 144Z", this.c("sage")) +
            draw("M65 77L74 108L83 77Z", this.c("ivory")) +
            draw("M74 82l-8 -4v9ZM74 82l8 -4v9Z", this.c("sage-deep")) +
            draw("M126 76C112 92 108 122 94 144Q128 152 164 144C146 122 142 90 126 76Z", this.c("ivory")) +
            draw("M115 100Q126 106 139 100M112 144Q116 126 124 112M142 144Q138 126 132 112") +
            `<circle cx="74" cy="52" r="20" style="fill:${this.c("ivory")};stroke:${this.c("sage-deep")}" stroke-width="1.3"/>` +
            draw("M54 50C52 26 92 22 94 48C84 46 76 40 72 34C68 44 62 48 54 50Z", this.c("stem")) +
            `<circle cx="126" cy="52" r="20" style="fill:${this.c("ivory")};stroke:${this.c("sage-deep")}" stroke-width="1.3"/>` +
            `<circle cx="140" cy="30" r="9" style="fill:${this.c("stem")}"/>` +
            draw("M106 52C104 24 146 22 146 52C136 48 128 42 124 34C120 44 114 50 106 52Z", this.c("stem")) +
            face(74) + face(126) +
            draw("M100 24C90 16 90 6 96 6Q100 6 100 11Q100 6 104 6C110 6 110 16 100 24Z", this.c("rose")) +
            draw("M98 112q5 4 10 0") + draw("M106 100a7 7 0 1 0 .1 0M100 98a6 6 0 1 0 .1 0", this.c("champagne")));
    },
    ribbon() {
        return this.wrap("0 0 200 200", () => this.stroke("M100 82C68 44 26 52 34 80S80 96 100 82C132 44 174 52 166 80S120 96 100 82M100 82C90 116 68 124 62 164M100 82C110 116 132 124 138 164", "beige"));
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
        setTimeout(() => document.dispatchEvent(new Event("intro:done")), 500);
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
            } catch { }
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
        // 헤더 아래가 어두운 영역이면 아이콘을 밝은색으로
        const tone = () => {
            const dark = $$(".cover, .dark, .snap, footer").some((area) => {
                const { top, bottom } = area.getBoundingClientRect();
                return top <= 34 && bottom >= 34;
            });
            $("nav").classList.toggle("on-dark", dark);
        };
        addEventListener("scroll", tone, { passive: true });
        tone();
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
        this.audio = new Audio("audio/bgm.mp3");
        this.audio.loop = true;
        this.audio.preload = "auto";
        const button = $("#sound");
        const update = (on) => {
            button.innerHTML = MenuModule.icon(on ? "ico-on" : "i3");
            button.setAttribute("aria-pressed", String(on));
            button.setAttribute("aria-label", on ? "배경음악 끄기" : "배경음악 켜기");
        };
        update(false);
        // 페이지 로드 시 자동재생 시도
        const autoPlay = async () => {
            try {
                await this.audio.play();
                update(true);
            } catch {
                update(false);
            }
        };
        autoPlay();
        // 첫 사용자 터치 시 재생 재시도
        const firstInteraction = async () => {
            if (this.audio.paused) {
                try {
                    await this.audio.play();
                    update(true);
                } catch {}
            }
            document.removeEventListener("pointerdown", firstInteraction);
        };
        document.addEventListener("pointerdown", firstInteraction);
        // 음악 버튼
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
                update(false);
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
    init() {
        this.photos = $$(".gallery img");
        this.box = $("#box");
        this.build();
        $("#thumbs").innerHTML = this.photos.map((photo, index) => `<button data-thumb="${index}" aria-label="사진 ${index + 1}"><img src="${photo.src}" alt=""></button>`).join("");
        $$("[data-thumb]").forEach((button) => (button.onclick = () => this.show(+button.dataset.thumb)));
        $$("[data-photo]").forEach((button) => {
            button.onclick = () => {
                this.show(+button.dataset.photo, false);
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
        this.drag(this.stage);
    },
    build() {
        // 앞뒤에 복제 사진을 두어 처음↔끝도 한 칸만 이동
        this.stage = document.createElement("div");
        this.track = document.createElement("div");
        this.stage.className = "stage";
        this.track.className = "track";
        const last = this.photos.length - 1;
        [this.photos[last], ...this.photos, this.photos[0]].forEach((photo) => {
            const image = document.createElement("img");
            image.src = photo.src;
            image.alt = photo.alt;
            image.draggable = false;
            this.track.append(image);
        });
        this.stage.append(this.track);
        this.box.querySelector("img").replaceWith(this.stage);
    },
    move(offset = 0, animate = true) {
        this.track.style.transition = animate ? "" : "none";
        this.track.style.transform = `translate3d(calc(${-this.position * 100}% + ${offset}px),0,0)`;
    },
    normalize() {
        // 복제 사진에 있으면 같은 실제 사진 위치로 즉시 이동
        const count = this.photos.length;
        if (this.position !== 0 && this.position !== count + 1) return;
        this.position = this.position === 0 ? count : 1;
        this.move(0, false);
        void this.track.offsetWidth;
    },
    drag(stage) {
        let start = 0;
        let distance = 0;
        let time = 0;
        let active = false;
        const end = (cancelled) => {
            if (!active) return;
            active = false;
            stage.classList.remove("dragging");
            const flick = Math.abs(distance) / (performance.now() - time) > 0.4 && Math.abs(distance) > 20;
            if (!cancelled && (flick || Math.abs(distance) > stage.clientWidth * 0.2)) this.show(this.current + (distance < 0 ? 1 : -1));
            else this.move();
        };
        stage.onpointerdown = (event) => {
            if (event.button !== 0 || !event.isPrimary) return;
            this.normalize();
            active = true;
            start = event.clientX;
            distance = 0;
            time = performance.now();
            stage.setPointerCapture(event.pointerId);
            stage.classList.add("dragging");
        };
        stage.onpointermove = (event) => {
            if (!active) return;
            distance = event.clientX - start;
            this.move(distance, false);
        };
        stage.onpointerup = () => end(false);
        stage.onpointercancel = () => end(true);
    },
    show(index, animate = true) {
        if (animate) this.normalize();
        this.current = (index + this.photos.length) % this.photos.length;
        this.position = (animate ? index : this.current) + 1;
        this.move(0, animate);
        $$("[data-thumb]").forEach((button, buttonIndex) => button.classList.toggle("on", buttonIndex === this.current));
        this.box.querySelector("span").textContent = `${this.current + 1} / ${this.photos.length}`;
    },
};

/* 스크롤 등장과 현재 메뉴 */
const ScrollModule = {
    // 요소 종류별 등장 효과: [효과 이름, 대상]
    effects: [
        ["write", ".head p, .cover-script"],
        ["focus", ".head h2, .who, .venue, .snap h2, footer h2"],
        ["draw", ".orn"],
        ["arch", ".person img"],
        ["photo", ".gallery button"],
        ["deco", ".section > .deco, .person > .deco"],
        ["rise", ".venue + p, .snap p, .letter p, .sign, .person small, .person h3, .person p, .hint, .ceremony-date > *, .caps, dl div, .note, .card, .snap .chip, footer p, .cover-date, .cover-venue"],
        ["soft", ".gallery + .btn, .cal, .countdown, .map, .actions, #ics, footer .actions"],
    ],
    reveal() {
        const show = (entries, source) => {
            // 함께 들어온 요소는 문서 순서대로 시간차를 둠
            entries
                .filter((entry) => entry.isIntersecting)
                .sort((a, b) => (a.target.compareDocumentPosition(b.target) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
                .forEach(({ target }, index) => {
                    target.style.setProperty("--delay", `${Math.min(index * 0.2, 1)}s`);
                    target.classList.add("fx-in");
                    source.unobserve(target);
                });
        };
        const observer = new IntersectionObserver(
            show,
            { rootMargin: "0px 0px -18% 0px" }
        );
        // 페이지 끝의 푸터는 -18% 선까지 올라올 수 없으므로 여백 없이 관찰
        const endObserver = new IntersectionObserver(show);
        const cover = [];
        this.effects.forEach(([name, selector]) => {
            $$(selector).forEach((element) => {
                if (element.dataset.fx) return;
                element.dataset.fx = name;
                if (element.closest(".cover")) cover.push(element);
                else (element.closest("footer") ? endObserver : observer).observe(element);
            });
        });
        // 커버 글자는 인트로가 걷힌 뒤에 시작
        const showCover = () => cover.forEach((element) => observer.observe(element));
        if ($("#intro")) document.addEventListener("intro:done", showCover, { once: true });
        else showCover();
    },
    init() {
        this.reveal();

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
                days: String(Math.floor(remaining / 864e5)).padStart(2, "0"),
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

/* 꽃잎 파티클: 적은 수를 천천히 */
const ParticleModule = {
    init() {
        this.container = $("#petals");
        if (!this.container) return;
        this.timer = setInterval(() => this.create(), 2200);
        document.addEventListener("visibilitychange", () => {
            if (document.hidden) this.container.replaceChildren();
        });
    },
    create() {
        if (document.hidden || this.container.childElementCount >= 7) return;
        const element = document.createElement("i");
        const depth = Math.random();
        const size = 9 + depth * 7;
        const drift = (Math.random() - 0.5) * 80;
        const spin = (Math.random() - 0.5) * 240;
        element.className = "particle";
        element.innerHTML = BotanicalArt.ivoryPetal();
        element.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size * 1.2}px;opacity:${0.35 + depth * 0.3}`;
        this.container.append(element);
        element.animate(
            [
                { transform: "translate3d(0,0,0) rotate(0deg)" },
                { transform: `translate3d(${drift}px,55vh,0) rotate(${spin * 0.5}deg) rotateY(55deg)` },
                { transform: `translate3d(${drift * 0.3}px,112vh,0) rotate(${spin}deg)` },
            ],
            { duration: 20000 - depth * 6000, easing: "linear", fill: "forwards" }
        ).onfinish = () => element.remove();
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