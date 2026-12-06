/* ==========================================================================
   Site settings — edit these values, no other file needs to change.
   ========================================================================== */

window.SITE_CONFIG = {
  /*
   * Availability badge shown in the hero section.
   *   'available'  → "Available for work"
   *   'open'       → "Open to new opportunities"
   *   'internship' → "Looking for an internship"
   *   'hidden'     → no badge at all
   */
  availability: 'open',

  email: 'erismustaffa@gmail.com',
  phone: '+38344380789',
  phoneDisplay: '+383 44 380 789',
};

/* ==========================================================================
   Projects — data used by the project modal (screenshots, demo, video,
   source link, run instructions). The visible texts live in translations.js
   under the keys p.<id>.*  —  see README.md → "Adding a new project".
   ========================================================================== */

window.PROJECTS = {
  venus: {
    tech: ['Node.js', 'SQLite', 'JavaScript', 'WebGL / GLSL', 'HTML5', 'CSS3'],
    features: 5,
    screenshots: [
      'assets/projects/venus/hero.jpg',
      'assets/projects/venus/rooms.jpg',
      'assets/projects/venus/booking.jpg',
      'assets/projects/venus/mobile.jpg',
    ],
    demo: 'demos/venus-intro/index.html',
    video: 'assets/projects/venus/preview.mp4',
    poster: 'assets/projects/venus/hero.jpg',
    source: '', // add a public repository URL here to show a "Source code" button
    run: ['cd venus', 'npm start', '# → http://localhost:3000'],
    tests: 'npm test',
  },
  statex: {
    tech: ['Node.js', 'SQLite', 'JavaScript', 'WebGL2', 'HTML5', 'CSS3', 'OpenStreetMap'],
    features: 5,
    screenshots: [
      'assets/projects/statex/hero.jpg',
      'assets/projects/statex/listings.jpg',
      'assets/projects/statex/building-3d.jpg',
      'assets/projects/statex/property.jpg',
      'assets/projects/statex/mobile.jpg',
    ],
    demo: 'demos/statex-3d/index.html',
    video: '',
    source: '',
    run: ['cd statex-rks', 'node server.js', '# → http://localhost:3000'],
    tests: 'npm test',
  },
  webrks: {
    tech: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Three.js', 'GSAP', 'Framer Motion'],
    features: 4,
    screenshots: [
      'assets/projects/webrks/hero.jpg',
      'assets/projects/webrks/services.jpg',
      'assets/projects/webrks/projects.jpg',
      'assets/projects/webrks/contact.jpg',
    ],
    demo: 'demos/webrks/',
    video: '',
    source: '', // the GitHub repository is currently private
    run: ['cd webrks', 'npm install', 'npm run dev', '# → http://localhost:3000'],
    tests: '',
  },
};
