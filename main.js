/* main.js - 3D animations & Logic */

document.addEventListener('DOMContentLoaded', function(){

  // 1. PRELOADER & AOS
  const preloader = document.getElementById('preloader');
  window.addEventListener('load', () => {
    preloader.classList.add('opacity-0');
    setTimeout(() => {
      preloader.style.display = 'none';
      if(window.AOS) AOS.init({ duration: 800, once: true, offset: 100 });
    }, 500);
  });

  // 2. NAVBAR SCROLL EFFECT
  const nav = document.getElementById('mainNav');
  window.addEventListener('scroll', () => {
    if(window.scrollY > 50) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  });

  // 3. MOBILE TOGGLE
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  if(menuToggle){
    menuToggle.addEventListener('click', ()=> mobileMenu.classList.toggle('hidden'));
  }

  // 4. SMOOTH SCROLL INTERNAL LINKS
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click', function(e){
      const target = document.querySelector(this.getAttribute('href'));
      if(target){
        e.preventDefault();
        mobileMenu.classList.add('hidden'); // close menu if open
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // 5. THREE.JS 3D PARTICLE WAVE
  function initThreeJS() {
    const container = document.getElementById('canvas-container');
    if(!container) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xffffff, 0.002); // Soft fog

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 30;
    camera.position.y = 5;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);

    // Particles Geometry
    const geometry = new THREE.BufferGeometry();
    const count = 1500;
    const positions = new Float32Array(count * 3);
    
    for(let i = 0; i < count * 3; i++) {
      positions[i] = (Math.random() - 0.5) * 80; // Spread wide
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Material (Red Dots)
    const material = new THREE.PointsMaterial({
      color: 0xcc0000,
      size: 0.3,
      transparent: true,
      opacity: 0.8
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    // Mouse Interaction
    let mouseX = 0;
    let mouseY = 0;
    
    document.addEventListener('mousemove', (event) => {
      mouseX = event.clientX - window.innerWidth / 2;
      mouseY = event.clientY - window.innerHeight / 2;
    });

    // Animation Loop
    let time = 0;
    function animate() {
      requestAnimationFrame(animate);
      time += 0.05;

      // Gentle wave motion
      const positions = particles.geometry.attributes.position.array;
      for(let i = 0; i < count; i++) {
        const x = positions[i * 3];
        // Calculate Y based on sine wave and time
        positions[i * 3 + 1] = Math.sin((x + time) * 0.3) * 2 + (Math.sin((x + time * 2) * 0.5) * 2);
      }
      particles.geometry.attributes.position.needsUpdate = true;

      // Mouse rotation effect
      particles.rotation.y += 0.001;
      particles.rotation.x += (mouseY * 0.0001 - particles.rotation.x) * 0.05;
      particles.rotation.y += (mouseX * 0.0001 - particles.rotation.y) * 0.05;

      renderer.render(scene, camera);
    }
    animate();

    // Resize handler
    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }
  initThreeJS();


  // 6. PRODUCT FILTERING (Existing Logic)
  document.querySelectorAll('.filter-btn').forEach(btn=>{
    btn.addEventListener('click', () => {
      // visual state
      document.querySelectorAll('.filter-btn').forEach(b=> {
        b.classList.remove('bg-red-600','text-white', 'ring-2', 'ring-red-600', 'ring-offset-2');
        b.classList.add('bg-white', 'text-gray-600');
      });
      btn.classList.remove('bg-white', 'text-gray-600');
      btn.classList.add('bg-red-600','text-white', 'ring-2', 'ring-red-600', 'ring-offset-2');

      const filter = btn.getAttribute('data-filter');
      document.querySelectorAll('#productGrid > div').forEach(card=>{
        const cat = card.getAttribute('data-category') || 'all';
        if(filter==='all' || filter === cat){
          card.style.display = '';
          // simple fade in reset
          card.style.opacity = '0';
          setTimeout(()=> card.style.opacity = '1', 50);
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // 7. COUNTERS (Existing Logic)
  const counters = document.querySelectorAll('.counter');
  const runCounter = (el) => {
    const target = +el.getAttribute('data-target');
    const duration = 1500;
    let start = 0;
    const step = (timestamp) => {
      start += Math.ceil(target / (duration / 16));
      if(start >= target) start = target;
      el.textContent = start.toLocaleString();
      if(start < target) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const obs = new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        runCounter(entry.target);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });
  counters.forEach(c => obs.observe(c));

  // 8. CONTACT FORM MAILTO (Existing Logic)
  const contactForm = document.getElementById('contactForm');
  if(contactForm){
    contactForm.addEventListener('submit', function(e){
      e.preventDefault();
      const form = new FormData(contactForm);
      const name = form.get('name') || '';
      const email = form.get('email') || '';
      const message = form.get('message') || '';
      const phone = form.get('phone') || '';
      const subject = encodeURIComponent('Website Inquiry from ' + name);
      const body = encodeURIComponent('Name: '+name+'%0APhone: '+phone+'%0AEmail: '+email+'%0A%0AMessage:%0A'+message);
      window.location.href = `mailto:chandufiresafetyhsn@gmail.com?subject=${subject}&body=${body}`;
    });
  }

});
      
