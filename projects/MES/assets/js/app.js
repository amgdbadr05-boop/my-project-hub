document.addEventListener('DOMContentLoaded', () => {
  const current = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('nav a').forEach(a => {
    const href = (a.getAttribute('href') || '').split('/').pop();
    if (href === current) a.classList.add('active');
  });
  const navbar = document.querySelector('.navbar');
  if (navbar) window.addEventListener('scroll', () => {
    navbar.style.transform = window.scrollY > 80 ? 'translateY(-5px)' : 'translateY(0)';
    navbar.style.boxShadow = window.scrollY > 80 ? '0 20px 50px rgba(0,0,0,.15)' : '';
  });
  document.addEventListener('mousemove', e => {
    document.querySelectorAll('.orb').forEach((orb, i) => {
      const speed = (i + 1) * 8;
      orb.style.transform = `translate(${e.clientX / innerWidth * speed}px, ${e.clientY / innerHeight * speed}px)`;
    });
  });
});
