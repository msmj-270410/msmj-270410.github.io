/* 공통 선택자 */
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const pad = (number) => String(number).padStart(2, "0");

/* 카운트다운 드럼 */
const DrumModule = {
    init() {
        $$('[data-drum]').forEach((element) => {
            element.innerHTML = [...'0123456789'].map((number) => `<i>${number}</i>`).join('');
        });
    }
};

/* 인트로 봉투와 메인 커버 전환 */
const IntroModule = {
    done: false,
    init() {
        this.intro = $('#intro');
        if (!this.intro) return;

        scrollTo(0, 0);
        document.body.classList.add('lock');

        this.intro.querySelector('.skip').onclick = () => this.enter();
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') this.enter();
        });

        const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (reduceMotion) {
            this.enter();
            return;
        }

        this.timer = setTimeout(() => this.expand(), 2950);
    },

    enter() {
        if (this.done) return;
        this.done = true;

        clearTimeout(this.timer);
        this.animation?.cancel();
        this.movingCard?.remove();

        this.intro?.remove();
        document.body.classList.remove('lock');
    },

    expand() {
        if (this.done || !this.intro) return;

        const card = this.intro.querySelector('.env-card');
        const cover = $('.cover');
        if (!card || !cover) {
            this.enter();
            return;
        }

        // card 애니메이션의 translateY(-68%)가 측정값에 섞이지 않도록 초기화
        card.style.animation = 'none';
        card.style.transform = 'none';
        void card.offsetWidth;

        const from = card.getBoundingClientRect();
        const to = cover.getBoundingClientRect();

        // fixed 요소를 body로 옮겨 #intro의 overflow에 잘리지 않게 함
        card.classList.add('intro-transition');
        card.style.cssText = `
            position: fixed;
            inset: auto;
            left: ${from.left}px;
            top: ${from.top}px;
            width: ${from.width}px;
            height: ${from.height}px;
            margin: 0;
            z-index: 201;
            transform: none;
            transform-origin: top left;
            animation: none;
        `;

        this.movingCard = card;
        document.body.append(card);

        this.animation = card.animate(
            [
                {
                    left: `${from.left}px`,
                    top: `${from.top}px`,
                    width: `${from.width}px`,
                    height: `${from.height}px`
                },
                {
                    left: `${to.left}px`,
                    top: `${to.top}px`,
                    width: `${to.width}px`,
                    height: `${to.height}px`
                }
            ],
            {
                duration: 820,
                easing: 'cubic-bezier(.65,0,.35,1)',
                fill: 'forwards'
            }
        );

        this.animation.onfinish = () => {
            if (this.done) return;
            this.movingCard?.remove();
            this.movingCard = null;
            this.intro.style.opacity = '0';
            this.timer = setTimeout(() => this.enter(), 300);
        };
    }
};

/* 알림과 복사 */
const ShareModule = {
    timer: null,
    init() {
        $$('[data-copy]').forEach((button) => {
            button.onclick = () => this.copy(button.dataset.copy);
        });
        $('#copy-link').onclick = () => this.copy(location.href);
        $('#share').onclick = async () => {
            if (!navigator.share) return this.copy(location.href);
            try {
                await navigator.share({ title: document.title, url: location.href });
            } catch {}
        };
    },
    toast(text) {
        const element = $('#toast');
        element.textContent = text;
        element.classList.add('show');
        clearTimeout(this.timer);
        this.timer = setTimeout(() => element.classList.remove('show'), 1800);
    },
    async copy(value) {
        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(value);
            } else {
                const input = document.createElement('textarea');
                input.value = value;
                input.style.cssText = 'position:fixed;opacity:0';
                document.body.append(input);
                input.select();
                if (!document.execCommand('copy')) throw new Error('copy failed');
                input.remove();
            }
            this.toast('복사되었습니다.');
        } catch {
            this.toast('복사할 수 없어요: ' + value);
        }
    }
};

/* 메뉴와 화면 이동 */
const MenuModule = {
    icon(id) {
        return `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
    },
    setMenu(open) {
        $('.panel').classList.toggle('open', open);
        $('#toggle').setAttribute('aria-expanded', String(open));
        $('#toggle').setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
        $('#toggle').innerHTML = this.icon(open ? 'ico-close' : 'i4');
    },
    init() {
        document.addEventListener('click', (event) => {
            if (!event.composedPath().includes($('nav'))) this.setMenu(false);
        });
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') this.setMenu(false);
        });
        $('#toggle').onclick = () => this.setMenu(!$('.panel').classList.contains('open'));
        $$('[data-go]').forEach((button) => {
            button.onclick = () => {
                document.getElementById(button.dataset.go).scrollIntoView({ behavior: 'smooth' });
                this.setMenu(false);
            };
        });
    }
};

/* 배경음악 */
const AudioModule = {
    init() {
        this.audio = new Audio('audio/bgm.wav');
        this.audio.loop = true;
        this.audio.preload = 'none';
        $('#sound').onclick = async () => {
            if (this.audio.paused) {
                try {
                    await this.audio.play();
                    $('#sound').innerHTML = MenuModule.icon('ico-on');
                    $('#sound').setAttribute('aria-pressed', 'true');
                    $('#sound').setAttribute('aria-label', '배경음악 끄기');
                } catch {
                    ShareModule.toast('음악 파일을 재생할 수 없습니다.');
                }
            } else {
                this.audio.pause();
                $('#sound').innerHTML = MenuModule.icon('i3');
                $('#sound').setAttribute('aria-pressed', 'false');
                $('#sound').setAttribute('aria-label', '배경음악 켜기');
            }
        };
    }
};

/* 캘린더 다운로드 */
const CalendarModule = {
    init() {
        const button = $('#ics');
        const countdown = $('.countdown');
        if (!button || !countdown) return;

        button.onclick = () => {
            const start = new Date(countdown.dataset.date);
            if (Number.isNaN(start.getTime())) {
                ShareModule.toast('예식 날짜를 확인해 주세요.');
                return;
            }

            const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
            const toICSDate = (date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
            const escapeICS = (value) => value.replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\\;').replace(/\n/g, '\\n');

            const text = [
                'BEGIN:VCALENDAR',
                'VERSION:2.0',
                'PRODID:-//Wedding Invitation//KO',
                'CALSCALE:GREGORIAN',
                'BEGIN:VEVENT',
                `UID:wedding-${toICSDate(start)}`,
                `DTSTAMP:${toICSDate(new Date())}`,
                `DTSTART:${toICSDate(start)}`,
                `DTEND:${toICSDate(end)}`,
                `SUMMARY:${escapeICS('배민성 ♥ 지민주 결혼식')}`,
                `LOCATION:${escapeICS('공간더그린 아트포레 A동 408호')}`,
                'END:VEVENT',
                'END:VCALENDAR'
            ].join('\r\n');

            const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' }));
            const link = document.createElement('a');
            link.href = url;
            link.download = 'wedding.ics';
            document.body.append(link);
            link.click();
            link.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        };
    }
};

/* 갤러리 라이트박스 */
const GalleryModule = {
    current: 0,
    startX: 0,
    init() {
        this.photos = $$('.gallery img');
        this.box = $('#box');
        $('#thumbs').innerHTML = this.photos.map((photo, index) => `<button data-thumb="${index}" aria-label="사진 ${index + 1}"><img src="${photo.src}" alt=""></button>`).join('');
        $$('[data-thumb]').forEach((button) => button.onclick = () => this.show(+button.dataset.thumb));
        $$('[data-photo]').forEach((button) => {
            button.onclick = () => {
                this.show(+button.dataset.photo);
                this.box.showModal();
                document.body.classList.add('lock');
            };
        });
        this.box.onclose = () => document.body.classList.remove('lock');
        $('#close').onclick = () => this.box.close();
        $('#prev').onclick = () => this.show(this.current - 1);
        $('#next').onclick = () => this.show(this.current + 1);
        this.box.querySelector('img').onclick = (event) => event.target.classList.toggle('zoom');
        this.box.onkeydown = (event) => {
            if (event.key === 'ArrowLeft') this.show(this.current - 1);
            if (event.key === 'ArrowRight') this.show(this.current + 1);
        };
        this.box.ontouchstart = (event) => this.startX = event.touches[0].clientX;
        this.box.ontouchend = (event) => {
            const distance = event.changedTouches[0].clientX - this.startX;
            if (Math.abs(distance) > 40) this.show(this.current + (distance < 0 ? 1 : -1));
        };
    },
    show(index) {
        this.current = (index + this.photos.length) % this.photos.length;
        const image = this.box.querySelector('img');
        image.src = this.photos[this.current].src;
        image.alt = this.photos[this.current].alt;
        $$('[data-thumb]').forEach((button, buttonIndex) => button.classList.toggle('on', buttonIndex === this.current));
        image.classList.remove('zoom');
        this.box.querySelector('span').textContent = `${this.current + 1} / ${this.photos.length}`;
    }
};

/* 스크롤 등장과 현재 메뉴 */
const ScrollModule = {
    init() {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('in'));
        }, { threshold: 0.08 });
        $$('.reveal').forEach((element) => revealObserver.observe(element));

        const menuObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const currentId = entry.target.id || 'top';
                $$('[data-go]').forEach((button) => {
                    const active = button.dataset.go === currentId;
                    button.classList.toggle('active', active);
                    if (active) button.setAttribute('aria-current', 'location');
                    else button.removeAttribute('aria-current');
                });
            });
        }, { rootMargin: '-30% 0px -65%' });
        $$('.cover, main > .section, main > .snap').forEach((element) => menuObserver.observe(element));

        $$('.section').forEach((section) => {
            if (section.querySelector('.branch')) section.classList.add('in');
        });
    }
};

/* 카운트다운 */
const CountdownModule = {
    init() {
        const countdown = $('.countdown');
        const weddingDate = new Date(countdown.dataset.date);
        const tick = () => {
            const remaining = weddingDate - Date.now();
            if (remaining <= 0) {
                countdown.textContent = '소중한 축복에 감사드립니다';
                clearInterval(this.loop);
                return;
            }
            const values = {
                days: String(Math.floor(remaining / 864e5)).padStart(3, '0'),
                hours: pad(Math.floor(remaining / 36e5) % 24),
                minutes: pad(Math.floor(remaining / 6e4) % 60),
                seconds: pad(Math.floor(remaining / 1e3) % 60)
            };
            for (const key in values) {
                $$(`[data-drum="${key}"]`).forEach((element, index) => element.style.setProperty('--n', values[key][index]));
            }
        };
        this.loop = setInterval(tick, 1000);
        tick();
    }
};

/* 보태니컬 파티클 */
const ParticleModule = {
    init() {
        this.container = $('#petals');
        if (!this.container || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

        this.timer = setInterval(() => this.create(), 1200);
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) this.container.replaceChildren();
        });
    },

    create() {
        if (document.hidden || this.container.childElementCount >= 12) return;

        const element = document.createElement('i');
        const roll = Math.random();
        const kind = roll < 0.72 ? 'leaf' : roll < 0.96 ? 'petal' : 'dust';
        const size = kind === 'dust' ? 1 + Math.random() * 2 : kind === 'leaf' ? 6 + Math.random() * 5 : 7 + Math.random() * 7;

        element.className = `particle ${kind}`;
        element.style.cssText = `left:${Math.random() * 100}vw;width:${size}px;height:${kind === 'dust' ? size + 'px' : size * (1.35 + Math.random() * 0.5) + 'px'};opacity:${0.25 + Math.random() * 0.5}`;
        this.container.append(element);

        element.animate(
            [
                { transform: 'translate3d(0,-10vh,0) rotate(0deg)' },
                { transform: `translate3d(${Math.random() * 80 - 40}px,110vh,0) rotate(${240 + Math.random() * 500}deg)` }
            ],
            { duration: 12000 + Math.random() * 5000, easing: 'linear', fill: 'forwards' }
        ).onfinish = () => element.remove();
    }
};

/* 앱 초기화 */
const App = {
    init() {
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
    }
};

App.init();
