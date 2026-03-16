// ── CURSOR GLOW ──
const glow = document.getElementById('cursorGlow');
document.addEventListener('mousemove', e => {
  glow.style.left = e.clientX + 'px';
  glow.style.top  = e.clientY + 'px';
});

// ── SCROLL REVEAL ──
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// ── GITHUB API ──
const GITHUB_USER = 'HainZukk';

async function loadGitHub() {
  try {
    // User info
    const userRes = await fetch(`https://api.github.com/users/${GITHUB_USER}`);
    const user = await userRes.json();
    const repoCount = document.getElementById('repo-count');
    if (repoCount) repoCount.textContent = user.public_repos ?? '—';

    // Repos
    const repoRes = await fetch(
      `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=12`
    );
    const repos = await repoRes.json();
    renderProjects(repos);

  } catch (err) {
    document.getElementById('projects-grid').innerHTML =
      `<div class="projects-loading">No se pudieron cargar los repos. <a href="https://github.com/${GITHUB_USER}" target="_blank" style="color:var(--accent)">Ver en GitHub ↗</a></div>`;
  }
}

const langColors = {
  Python: '#3572A5',
  JavaScript: '#f1e05a',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Jupyter: '#DA5B0B',
  TypeScript: '#2b7489',
  Java: '#b07219',
  'C++': '#f34b7d',
  C: '#555',
};

function renderProjects(repos) {
  const grid = document.getElementById('projects-grid');
  const filtered = repos.filter(r => !r.fork);

  if (!filtered.length) {
    grid.innerHTML = `<div class="projects-loading">Aún no hay repositorios públicos. <a href="https://github.com/${GITHUB_USER}" target="_blank" style="color:var(--accent)">Ver GitHub ↗</a></div>`;
    return;
  }

  grid.innerHTML = filtered.map(repo => {
    const lang = repo.language || '';
    const dot = langColors[lang]
      ? `<span class="lang-dot" style="background:${langColors[lang]}"></span>`
      : '';
    const desc = repo.description
      ? repo.description
      : '<span style="opacity:.5;font-style:italic">Sin descripción</span>';

    return `
    <a class="project-card" href="${repo.html_url}" target="_blank">
      <div class="project-header">
        <span class="project-icon">⬡</span>
        <div class="project-links">
          ${repo.homepage ? `<a class="project-link" href="${repo.homepage}" target="_blank" onclick="event.stopPropagation()">↗ demo</a>` : ''}
        </div>
      </div>
      <div class="project-name">${repo.name}</div>
      <div class="project-desc">${desc}</div>
      <div class="project-meta">
        ${lang ? `<span class="project-lang">${dot} ${lang}</span>` : ''}
        ${repo.stargazers_count ? `<span class="project-stars">★ ${repo.stargazers_count}</span>` : ''}
        <span class="project-stars" style="margin-left:auto;opacity:.5;font-size:.65rem">
          ${new Date(repo.updated_at).toLocaleDateString('es-AR', {month:'short', year:'numeric'})}
        </span>
      </div>
    </a>`;
  }).join('');
}

loadGitHub();
