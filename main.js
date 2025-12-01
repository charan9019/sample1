/* main.js - 3D Interactions & Animations */

document.addEventListener('DOMContentLoaded', function(){

  // 1. Initialize AOS
  if(window.AOS) AOS.init({ duration: 800, once: true });

  // 2. Mobile Menu Logic
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  if(menuToggle){
    menuToggle.addEventListener('click', ()=> mobileMenu.classList.toggle('hidden'));
  }

  // 3. Smooth Scroll
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click', function(e){
      const target = document.querySelector(this.getAttribute('href'));
      if(target){
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Close mobile menu if open
        if(!mobileMenu.classList.contains('hidden')) mobileMenu.classList.add('hidden');
      }
    });
  });

  // 4. Product Filtering
  document.querySelectorAll('.filter-btn').forEach(btn=>{
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b=> b.classList.remove('bg-red-600','text-white'));
      btn.classList.add('bg-red-600','text-white');

      const filter = btn.getAttribute('data-filter');
      document.querySelectorAll('#productGrid > div').forEach(card=>{
        const cat = card.getAttribute('data-category') || 'all';
        if(filter==='all' || filter === cat){
          card.style.display = '';
          setTimeout(() => {
             card.classList.remove('opacity-0','scale-95');
             card.classList.add('opacity-100','scale-100');
          }, 50); 
        } else {
          card.classList.add('opacity-0','scale-95');
          setTimeout(() => card.style.display = 'none', 300);
        }
      });
    });
  });

  // 5. Counters Logic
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

  // ---------------------------------------------------------
  // 6. THREE.JS 3D BACKGROUND (Cinematic Particles)
  // ---------------------------------------------------------
  function initThreeJS() {
    const canvas = document.querySelector('#bgCanvas');
    const container = document.querySelector('#home');
    
    if (!canvas || !container || !window.THREE) return;

    // Scene Setup
    const scene = new THREE.Scene();
    // No background color set here to keep it transparent so CSS bg shows
    
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / (window.innerHeight * 0.7), 0.1, 1000);
    camera.position.z = 30;

    const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight * 0.75); // Covers hero area
    renderer.setPixelRatio(window.devicePixelRatio);

    // Particles (Geometry)
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 400; // Number of particles

    const posArray = new Float32Array(particlesCount * 3);

    for(let i = 0; i < particlesCount * 3; i++) {
        // Random positions spread out
        posArray[i] = (Math.random() - 0.5) * 60; 
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

    // Material (The Look)
    // Creating a circular texture programmatically
    const sprite = new THREE.TextureLoader().load('https://threejs.org/examples/textures/sprites/disc.png'); 

    const material = new THREE.PointsMaterial({
        size: 0.5,
        color: 0xcc0000, // Brand Red
        transparent: true,
        opacity: 0.8,
        map: sprite,
        sizeAttenuation: true
    });

    // Mesh
    const particlesMesh = new THREE.Points(particlesGeometry, material);
    scene.add(particlesMesh);

    // Mouse Interaction Variables
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const windowHalfX = window.innerWidth / 2;
    const windowHalfY = window.innerHeight / 2;

    document.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX - windowHalfX);
        mouseY = (event.clientY - windowHalfY);
    });

    // Animation Loop
    const clock = new THREE.Clock();

    const tick = () => {
        targetX = mouseX * 0.001;
        targetY = mouseY * 0.001;

        // Smooth rotation
        particlesMesh.rotation.y += 0.05 * (targetX - particlesMesh.rotation.y);
        particlesMesh.rotation.x += 0.05 * (targetY - particlesMesh.rotation.x);
        
        // Constant gentle spin
        particlesMesh.rotation.z += 0.002;

        renderer.render(scene, camera);
        requestAnimationFrame(tick);
    }

    tick();

    // Resize handling
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / (window.innerHeight * 0.7);
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight * 0.75);
    });
  }

  // Initialize Three.js
  initThreeJS();


  // ---------------------------------------------------------
  // 7. 3D TILT INTERACTION FOR HERO IMAGE
  // ---------------------------------------------------------
  const heroCard = document.getElementById('hero3D');
  const heroContainer = document.querySelector('.hero-3d-container');

  if(heroCard && heroContainer) {
    heroContainer.addEventListener('mousemove', (e) => {
      const rect = heroContainer.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      // Calculate rotation based on cursor position
      // Max rotation 20deg
      const xRotation = -((y - rect.height/2) / rect.height * 20); 
      const yRotation = (x - rect.width/2) / rect.width * 20;
      
      // Apply the transform
      heroCard.style.transform = `rotateX(${xRotation}deg) rotateY(${yRotation}deg) scale(1.05)`;
      
      // Pause the floating animation while interacting
      heroCard.classList.remove('animate-float');
    });

    heroContainer.addEventListener('mouseleave', () => {
      // Reset to default
      heroCard.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';
      // Resume floating animation
      setTimeout(() => {
        heroCard.classList.add('animate-float');
      }, 300);
    });
  }

  // 8. Contact Form Handler
  const contactForm = document.getElementById('contactForm');
  if(contactForm){
    contactForm.addEventListener('submit', function(e){
      e.preventDefault();
      const form = new FormData(contactForm);
      const name = form.get('name') || '';
      const email = form.get('email') || '';
      const message = form.get('message') || '';
      const subject = encodeURIComponent('Website Inquiry from ' + name);
      const body = encodeURIComponent('Name: '+name+'%0AEmail: '+email+'%0A%0AMessage:%0A'+message);
      window.location.href = `mailto:chandufiresafetyhsn@gmail.com?subject=${subject}&body=${body}`;
    });
  }

});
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
      
