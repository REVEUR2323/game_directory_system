/*=============== SHOW MENU & NAV HIGHLIGHT ===============*/
const navList = document.getElementById('nav-list');
const navToggle = document.getElementById('nav-toggle');

if (navToggle) {
    navToggle.addEventListener('click', () => {
        navList.classList.toggle('show-menu');
    });
}

// Highlight active nav link based on current page
const navLinks = document.querySelectorAll('.nav__link');
navLinks.forEach(link => {
    if (link.href === window.location.href || link.getAttribute('href') === window.location.pathname.split('/').pop()) {
        link.classList.add('active');
    }
});

/*=============== SEARCH ===============*/
const searchBtn = document.getElementById('search-btn');
const searchInput = document.getElementById('search-input');
if (searchBtn && searchInput) {
    searchBtn.addEventListener('click', () => {
        const query = searchInput.value.trim();
        if (!query) {
            alert('Please enter a search term.');
            return;
        }
        // For now, navigate to recommendation page with query as hash or param
        window.location.href = `recommendation.html?q=${encodeURIComponent(query)}`;
    });
}

/*=============== BUTTON HANDLERS (delegated) ===============*/
document.addEventListener('click', (e) => {
    // View More buttons
    const v = e.target.closest('.view-more-btn');
    if (v) {
        const target = v.dataset.target || 'view.html';
        // allow passing game id/title via dataset if needed
        window.location.href = target;
        return;
    }

    // Play Now buttons
    const p = e.target.closest('.play-now-btn');
    if (p) {
        const game = p.dataset.game || 'Unknown Game';
        // In a real site you'd start the game or redirect to store; here we simulate
        alert(`Launching play for: ${game}`);
        return;
    }

    // Category buttons
    const c = e.target.closest('.category-btn');
    if (c) {
        const category = c.dataset.category || '';
        // navigate to recommendation page with category filter
        window.location.href = `recommendation.html?category=${encodeURIComponent(category)}`;
        return;
    }

    // Back button (id=back-btn)
    const b = e.target.closest('#back-btn');
    if (b) {
        // If there's a history, go back; otherwise go to home
        if (window.history.length > 1) window.history.back(); else window.location.href = 'index.html';
        return;
    }
});

/*=============== PAGE-SPECIFIC: Recommendations reads query params ===============*/
function getQueryParams() {
    const params = {};
    const queryString = window.location.search.substring(1);
    queryString.split('&').forEach(pair => {
        if (!pair) return;
        const [k, v] = pair.split('=');
        params[decodeURIComponent(k)] = decodeURIComponent(v || '');
    });
    return params;
}

if (window.location.pathname.endsWith('recommendation.html')) {
    const params = getQueryParams();
    const title = document.getElementById('reco-title') || document.querySelector('h1');
    if (params.q && title) {
        title.textContent = `Results for "${params.q}"`;
    } else if (params.category && title) {
        title.textContent = `Recommendations: ${params.category}`;
    }

    // Recommendation page: simple client-side filtering
    const cardsContainer = document.getElementById('reco-cards');
    const searchInputReco = document.getElementById('reco-search');
    const genreSelect = document.getElementById('filter-genre');
    const clearBtn = document.getElementById('filter-clear');

    function filterCards() {
        const q = (searchInputReco && searchInputReco.value || '').toLowerCase();
        const genre = (genreSelect && genreSelect.value || '').toLowerCase();
        const cards = cardsContainer ? Array.from(cardsContainer.querySelectorAll('.reco-row')) : [];
        cards.forEach(card => {
            const title = card.dataset.title ? card.dataset.title.toLowerCase() : '';
            const g = card.dataset.genre ? card.dataset.genre.toLowerCase() : '';
            const matchesQuery = !q || title.includes(q) || g.includes(q) || card.textContent.toLowerCase().includes(q);
            const matchesGenre = !genre || g.includes(genre);
            if (matchesQuery && matchesGenre) {
                card.style.display = '';
            } else {
                card.style.display = 'none';
            }
        });
    }

    if (searchInputReco) {
        searchInputReco.addEventListener('input', () => filterCards());
        // allow enter to go to detail if one result
        searchInputReco.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const visible = cardsContainer.querySelectorAll('.reco-row:not([style*="display: none"])');
                if (visible.length === 1) {
                    const v = visible[0].querySelector('.view-more-btn');
                    if (v) v.click();
                }
            }
        });
    }

    if (genreSelect) genreSelect.addEventListener('change', filterCards);
    if (clearBtn) clearBtn.addEventListener('click', () => { if (searchInputReco) searchInputReco.value=''; if (genreSelect) genreSelect.value=''; filterCards(); });

    // chip filters
    document.querySelectorAll('.chip').forEach(ch => ch.addEventListener('click', (e) => {
        const f = e.currentTarget.dataset.filter || '';
        if (searchInputReco) searchInputReco.value = f;
        filterCards();
    }));
}

/* Accessibility: allow Enter key to trigger search */
if (searchInput) {
    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') searchBtn.click();
    });
}

/*=============== Extra wiring for side icons and play now behavior ===============*/
document.addEventListener('click', (e) => {
    const side = e.target.closest('.icon-btn');
    if (side) {
        // map icons by index to pages - simple behavior for demo
        const icons = Array.from(document.querySelectorAll('.side-icons .icon-btn'));
        const idx = icons.indexOf(side);
        if (idx === 0) window.location.href = 'index.html';
        if (idx === 1) window.location.href = 'featured.html';
        if (idx === 2) window.location.href = 'recommendation.html';
        if (idx === 3) window.location.href = 'view.html';
    }

    const play = e.target.closest('.play-now-btn');
    if (play) {
        const game = play.dataset.game || 'Unknown Game';
        // open a new tab to view.html or external store; for now use view.html
        const url = 'view.html?game=' + encodeURIComponent(game);
        window.open(url, '_blank');
    }
});
