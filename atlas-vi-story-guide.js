(() => {
  const finder = document.querySelector('#vi-guide-finder');
  if (!finder) return;
  const input = finder.querySelector('input');
  const status = finder.querySelector('[role="status"]');
  const results = finder.querySelector('#vi-guide-search-results');
  const normalize = value => value.normalize('NFKD').toLowerCase()
    .replace(/[\u0300-\u036f'’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

  const guides = [];
  for (const chapter of document.querySelectorAll('#vi-story-guides .gvi-chapter')) {
    const stage = chapter.querySelector('h3').textContent.trim();
    const title = chapter.querySelector('details h4').textContent.trim();
    guides.push({text: stage, terms: normalize(stage + ' ' + title), href: '#' + chapter.id});
    for (const mission of chapter.querySelectorAll('[data-vi-missions] a')) {
      const name = mission.textContent.replace(/\s*↗\s*$/, '').trim();
      const hash = mission.getAttribute('href');
      const local = hash && hash.startsWith('#vi-mission-') && document.getElementById(hash.slice(1));
      guides.push({text: name + ' · ' + stage + (local ? '' : ' ↗'), terms: normalize(name), href: local ? '#' + local.id : null, source: local ? null : mission});
    }
  }

  for (const [id,terms] of [['vi-vehicle-guide','cars vehicles registration garage Moses'],['vi-weapon-guide','weapons guns gear up equipment armory'],['vi-factions','crews gangs factions operations']]) {
    const section = document.getElementById(id); if (section) guides.push({text:section.querySelector('h3').textContent,terms:normalize(terms),href:'#'+id});
  }
  for (const section of document.querySelectorAll("[data-library-terms]")) guides.push({text:section.querySelector("h3").textContent,terms:normalize(section.dataset.libraryTerms),href:"#"+section.id});
  function revealTarget() { const target = document.getElementById(location.hash.slice(1)); if (!target) return; const details = target.closest('details'); if (details) details.open = true; if (details || target.hasAttribute('data-guide-garage')) target.scrollIntoView({block:'start'}); }
  window.addEventListener('hashchange',revealTarget);
  window.addEventListener('load',revealTarget,{once:true});
  revealTarget();
  function search() {
    const query = normalize(input.value);
    results.replaceChildren();
    status.textContent = '';
    if (!query) return;
    const words = query.split(' ');
    // Read dynamically rendered property cards at search time, not at script load.
    const properties = Array.from(document.querySelectorAll('#vi-guide-garage-directory [data-guide-garage]'), card => {
      const name = card.querySelector('h5').textContent.trim();
      return {text:name + ' · Garage property',terms:normalize(name),href:'#'+card.id};
    });
    for (const guide of [...guides,...properties]) {
      if (!words.every(word => guide.terms.includes(word))) continue;
      const link = guide.source ? guide.source.cloneNode(false) : document.createElement('a');
      if (guide.href) link.href = guide.href;
      link.textContent = guide.text;
      results.append(link);
    }
    const count = results.childElementCount;
    status.textContent = count === 0 ? 'No matching guide. Browse the chapters below.'
      : count + (count === 1 ? ' matching guide.' : ' matching guides.');
  }

  // Same-fragment links do not fire hashchange. Reopen an intentionally
  // selected mission after its spoiler disclosure was manually closed.
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('a[href^="#"]');
    if (!link || link.getAttribute('href') !== location.hash ||
        !link.closest('#vi-guide-finder, #vi-story-guides')) return;
    revealTarget();
  });
  input.addEventListener('input', search);
  window.addEventListener('pageshow', search);
  finder.hidden = false;
  search();
})();
