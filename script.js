// ══════════════════════════════════════════════
//  YASH THAKOR — CYBERSECURITY & WEB DEV PORTFOLIO JS
// ══════════════════════════════════════════════

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── 1. GSAP ScrollTrigger ──
if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    if (prefersReducedMotion) {
        document.querySelectorAll('[data-aos]').forEach(el => el.classList.add('animated'));
    } else {
        document.querySelectorAll('[data-aos]').forEach(el => {
            gsap.to(el, {
                scrollTrigger: {
                    trigger: el,
                    start: 'top 88%',
                    onEnter: () => el.classList.add('animated'),
                },
                opacity: 1,
                y: 0,
                x: 0,
                duration: 0.75,
                ease: 'power3.out',
                delay: parseFloat(el.dataset.aosDelay || 0) / 1000
            });
        });
    }
}

// ── 2. Navbar, Scroll Progress & Back-to-Top ──
const navbar = document.getElementById('navbar');
const scrollProgress = document.getElementById('scrollProgress');
const backToTop = document.getElementById('backToTop');

function updateScrollUI() {
    const y = window.scrollY;
    if (navbar) navbar.classList.toggle('scrolled', y > 40);
    if (backToTop) backToTop.classList.toggle('visible', y > 480);

    if (scrollProgress) {
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;
        scrollProgress.style.transform = `scaleX(${ratio})`;
    }
}

window.addEventListener('scroll', updateScrollUI, { passive: true });
updateScrollUI();

if (backToTop) {
    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
}

// ── 3. Active Section Tracking ──
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            navLinks.forEach(l => l.classList.remove('active'));
            const active = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
            if (active) active.classList.add('active');
        }
    });
}, { rootMargin: '-40% 0px -45% 0px' });

sections.forEach(s => sectionObserver.observe(s));

// ── 4. Smooth Nav Scroll & Mobile Menu ──
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');

function closeMobileNav() {
    if (!navMenu || !navToggle) return;
    navMenu.classList.remove('open');
    navToggle.classList.remove('active');
    navToggle.setAttribute('aria-expanded', 'false');
}

if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
        const isOpen = navMenu.classList.toggle('open');
        navToggle.classList.toggle('active', isOpen);
        navToggle.setAttribute('aria-expanded', String(isOpen));
    });
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu && navMenu.classList.contains('open')) {
        closeMobileNav();
        if (navToggle) navToggle.focus();
    }
});

document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
        const href = a.getAttribute('href');
        const target = href && href.length > 1 ? document.querySelector(href) : null;
        if (target) {
            e.preventDefault();
            closeMobileNav();
            window.scrollTo({
                top: target.offsetTop - 72,
                behavior: prefersReducedMotion ? 'auto' : 'smooth'
            });
        }
    });
});

// ── 5. Role Text Rotator ──
const roles = [
    'Security Tester',
    'Web & API Pentester',
    'Android App Security Analyst',
    'Web Development'
];
let roleIndex = 0;
const roleEl = document.getElementById('role-text');

if (roleEl && !prefersReducedMotion && typeof gsap !== 'undefined') {
    setInterval(() => {
        gsap.to(roleEl, {
            opacity: 0,
            y: -8,
            duration: 0.3,
            ease: 'power2.in',
            onComplete: () => {
                roleIndex = (roleIndex + 1) % roles.length;
                roleEl.textContent = roles[roleIndex];
                gsap.fromTo(
                    roleEl,
                    { opacity: 0, y: 8 },
                    { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }
                );
            }
        });
    }, 2800);
}

// ── 6. Skill Category Filter & Live Keyword Search ──
const filterButtons = document.querySelectorAll('.filter-btn');
const skillGroups = document.querySelectorAll('.skill-group');
const skillSearch = document.getElementById('skillSearch');
const skillsEmpty = document.getElementById('skillsEmpty');
let activeCategory = 'all';

function applySkillFilters() {
    const query = skillSearch ? skillSearch.value.trim().toLowerCase() : '';
    let visibleCount = 0;

    skillGroups.forEach(group => {
        const categoryMatch = activeCategory === 'all' || group.dataset.category === activeCategory;
        const tags = group.querySelectorAll('.sg-tags span');
        const groupTitle = (group.querySelector('h3')?.textContent || '').toLowerCase();

        let tagMatchFound = false;
        tags.forEach(tag => {
            const text = tag.textContent.toLowerCase();
            const isMatch = query !== '' && text.includes(query);
            tag.classList.toggle('match', isMatch);
            tag.classList.toggle('dim', query !== '' && !isMatch && !groupTitle.includes(query));
            if (isMatch) tagMatchFound = true;
        });

        const searchMatch = query === '' || groupTitle.includes(query) || tagMatchFound;
        const show = categoryMatch && searchMatch;
        group.classList.toggle('is-hidden', !show);
        if (show) visibleCount += 1;
    });

    if (skillsEmpty) {
        skillsEmpty.hidden = visibleCount > 0;
    }
}

filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        activeCategory = btn.dataset.filter || 'all';
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        applySkillFilters();
    });
});

if (skillSearch) {
    skillSearch.addEventListener('input', applySkillFilters);
}

// ── 7. Toast & Copy Utilities ──
const toastEl = document.getElementById('toast');
let toastTimer = null;

function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
}

document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
        const value = btn.dataset.copy;
        if (!value) return;
        try {
            await navigator.clipboard.writeText(value);
            const label = btn.querySelector('span');
            btn.classList.add('copied');
            if (label) label.textContent = 'Copied';
            showToast(`Copied: ${value}`);
            setTimeout(() => {
                btn.classList.remove('copied');
                if (label) label.textContent = 'Copy';
            }, 2000);
        } catch {
            showToast('Copy failed — please copy manually.');
        }
    });
});

// ── 8. Quick Mailto Inquiry Form ──
const quickForm = document.getElementById('quickContactForm');
if (quickForm) {
    quickForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = (document.getElementById('qfName')?.value || '').trim();
        const topic = (document.getElementById('qfTopic')?.value || 'Portfolio Inquiry').trim();
        const message = (document.getElementById('qfMessage')?.value || '').trim();
        if (!name || !message) return;

        const subject = encodeURIComponent(`[Portfolio] ${topic} — ${name}`);
        const body = encodeURIComponent(`Hi Yash,\n\n${message}\n\nBest regards,\n${name}`);
        window.location.href = `mailto:thakoryash695@gmail.com?subject=${subject}&body=${body}`;
        showToast('Opening your email client...');
    });
}

// ── 9. Three.js Tactical Dark Background ──
const canvas = document.getElementById('bg-canvas');
if (canvas && typeof THREE !== 'undefined') {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    const scene = new THREE.Scene();

    const bgGeo = new THREE.PlaneGeometry(2, 2, 1, 1);
    const bgMat = new THREE.ShaderMaterial({
        uniforms: {
            uTime: { value: 0 },
            uRes: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) }
        },
        vertexShader: `void main(){gl_Position=vec4(position,1.0);}`,
        fragmentShader: `
            uniform float uTime;
            uniform vec2 uRes;
            void main(){
                vec2 uv = gl_FragCoord.xy / max(uRes, vec2(1.0));
                vec3 c1 = vec3(0.016, 0.039, 0.078);
                vec3 c2 = vec3(0.018, 0.078, 0.115);
                vec3 c3 = vec3(0.025, 0.055, 0.105);
                float t = sin(uTime * 0.25 + uv.x * 2.0) * 0.5 + 0.5;
                vec3 col = mix(mix(c1, c2, uv.y), c3, t * 0.35);
                gl_FragColor = vec4(col, 1.0);
            }`,
        depthTest: false,
        depthWrite: false
    });
    const bgMesh = new THREE.Mesh(bgGeo, bgMat);
    bgMesh.renderOrder = -1;
    scene.add(bgMesh);

    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 80;

    scene.add(new THREE.AmbientLight(0x0d1f3c, 2));

    const tealLight = new THREE.PointLight(0x00e5cc, 4.5, 220);
    tealLight.position.set(30, 40, 60);
    scene.add(tealLight);

    const emeraldLight = new THREE.PointLight(0x10b981, 3.2, 220);
    emeraldLight.position.set(-40, -30, 50);
    scene.add(emeraldLight);

    function glassMat(col = 0x00e5cc) {
        return new THREE.MeshPhysicalMaterial({
            color: col,
            metalness: 0.12,
            roughness: 0.08,
            transmission: 0.82,
            thickness: 0.3,
            clearcoat: 1,
            transparent: true,
            opacity: 0.55
        });
    }

    const objects3D = [];
    const ico = new THREE.Mesh(new THREE.IcosahedronGeometry(16, 1), glassMat(0x00e5cc));
    ico.position.set(42, 10, -35);
    scene.add(ico);
    objects3D.push({ mesh: ico, rx: 0.0022, ry: 0.003, floatSpeed: 0.45, floatAmp: 2.5 });

    const torus = new THREE.Mesh(new THREE.TorusGeometry(11, 2.5, 18, 72), glassMat(0x0ea5e9));
    torus.position.set(-46, 16, -44);
    scene.add(torus);
    objects3D.push({ mesh: torus, rx: 0.0035, ry: 0.0018, floatSpeed: 0.55, floatAmp: 3.2 });

    const octa = new THREE.Mesh(new THREE.OctahedronGeometry(9, 0), glassMat(0x10b981));
    octa.position.set(-22, -28, -26);
    scene.add(octa);
    objects3D.push({ mesh: octa, rx: 0.004, ry: 0.0025, floatSpeed: 0.5, floatAmp: 2.2 });

    const partGeo = new THREE.BufferGeometry();
    const partCount = 320;
    const partPos = new Float32Array(partCount * 3);
    for (let i = 0; i < partCount * 3; i++) {
        partPos[i] = (Math.random() - 0.5) * 280;
    }
    partGeo.setAttribute('position', new THREE.BufferAttribute(partPos, 3));
    const partMesh = new THREE.Points(partGeo, new THREE.PointsMaterial({
        size: 0.75,
        color: 0x00e5cc,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending
    }));
    scene.add(partMesh);

    let mX = 0;
    let mY = 0;
    if (!prefersReducedMotion) {
        document.addEventListener('mousemove', e => {
            mX = (e.clientX / window.innerWidth - 0.5) * 2;
            mY = -(e.clientY / window.innerHeight - 0.5) * 2;
        }, { passive: true });
    }

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
        bgMat.uniforms.uRes.value.set(window.innerWidth, window.innerHeight);
    });

    const clock = new THREE.Clock();
    function animate() {
        const t = clock.getElapsedTime();
        bgMat.uniforms.uTime.value = t;

        if (!prefersReducedMotion) {
            requestAnimationFrame(animate);
            camera.position.x += (mX * 12 - camera.position.x) * 0.04;
            camera.position.y += (mY * 8 - camera.position.y) * 0.04;
            camera.lookAt(scene.position);

            objects3D.forEach(obj => {
                obj.mesh.rotation.x += obj.rx;
                obj.mesh.rotation.y += obj.ry;
                obj.mesh.position.y += Math.sin(t * obj.floatSpeed) * 0.015 * obj.floatAmp;
            });

            partMesh.rotation.y += 0.0008;
            partMesh.rotation.x += 0.0004;
            tealLight.intensity = 4 + Math.sin(t * 1.1) * 1.2;
            emeraldLight.intensity = 2.8 + Math.cos(t * 0.9) * 1.0;
        }
        renderer.render(scene, camera);
    }
    animate();
}
