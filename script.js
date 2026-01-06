// API Configuration
const API_KEY = '5b77abaae7e267702ab51a5619abec02';
const API_BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';
const POSTER_SIZE = 'w500';
const BACKDROP_SIZE = 'w1280';

// DOM Elements
const moviesGrid = document.getElementById('moviesGrid');
const loading = document.getElementById('loading');
const errorMessage = document.getElementById('errorMessage');
const movieCount = document.getElementById('movieCount');
const movieModal = document.getElementById('movieModal');
const modalBody = document.getElementById('modalBody');
const header = document.querySelector('.header');

// State
let currentMovies = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    fetchNowPlayingMovies();
    setupScrollEffect();
});

// Fetch Now Playing Movies
async function fetchNowPlayingMovies() {
    try {
        showLoading();
        
        const response = await fetch(
            `${API_BASE_URL}/movie/now_playing?api_key=${API_KEY}&language=ko-KR&page=1&region=KR`
        );
        
        if (!response.ok) {
            throw new Error('API 요청 실패');
        }
        
        const data = await response.json();
        currentMovies = data.results;
        
        displayMovies(currentMovies);
        updateMovieCount(currentMovies.length);
        hideLoading();
        
    } catch (error) {
        console.error('영화 데이터 로딩 실패:', error);
        showError();
        hideLoading();
    }
}

// Display Movies
function displayMovies(movies) {
    moviesGrid.innerHTML = '';
    
    movies.forEach((movie, index) => {
        const movieCard = createMovieCard(movie, index);
        moviesGrid.appendChild(movieCard);
    });
}

// Create Movie Card
function createMovieCard(movie, index) {
    const card = document.createElement('div');
    card.className = 'movie-card';
    card.style.animationDelay = `${index * 0.05}s`;
    
    const posterPath = movie.poster_path 
        ? `${IMAGE_BASE_URL}/${POSTER_SIZE}${movie.poster_path}`
        : 'https://via.placeholder.com/500x750/667eea/ffffff?text=No+Image';
    
    const rating = movie.vote_average.toFixed(1);
    const releaseDate = formatDate(movie.release_date);
    
    card.innerHTML = `
        <div class="movie-poster-wrapper">
            <img src="${posterPath}" 
                 alt="${movie.title}" 
                 class="movie-poster"
                 loading="lazy">
            <div class="movie-rating">
                <span class="star-icon">★</span>
                <span class="rating-value">${rating}</span>
            </div>
        </div>
        <div class="movie-info">
            <h3 class="movie-title">${movie.title}</h3>
            <div class="movie-meta">
                <span class="movie-date">📅 ${releaseDate}</span>
            </div>
        </div>
    `;
    
    card.addEventListener('click', () => openMovieModal(movie));
    
    return card;
}

// Open Movie Modal
async function openMovieModal(movie) {
    try {
        // Fetch additional movie details
        const response = await fetch(
            `${API_BASE_URL}/movie/${movie.id}?api_key=${API_KEY}&language=ko-KR`
        );
        
        if (!response.ok) {
            throw new Error('영화 상세 정보 로딩 실패');
        }
        
        const movieDetails = await response.json();
        displayMovieModal(movieDetails);
        
    } catch (error) {
        console.error('영화 상세 정보 로딩 실패:', error);
        // Fallback to basic movie info
        displayMovieModal(movie);
    }
}

// Display Movie Modal
function displayMovieModal(movie) {
    const backdropPath = movie.backdrop_path 
        ? `${IMAGE_BASE_URL}/${BACKDROP_SIZE}${movie.backdrop_path}`
        : `${IMAGE_BASE_URL}/${POSTER_SIZE}${movie.poster_path}`;
    
    const rating = movie.vote_average.toFixed(1);
    const releaseDate = formatDate(movie.release_date);
    const runtime = movie.runtime ? `${movie.runtime}분` : '정보 없음';
    const genres = movie.genres 
        ? movie.genres.map(g => g.name).join(', ') 
        : '정보 없음';
    
    modalBody.innerHTML = `
        <div class="modal-backdrop">
            <img src="${backdropPath}" alt="${movie.title}">
        </div>
        <div class="modal-info">
            <h2 class="modal-title">${movie.title}</h2>
            ${movie.original_title !== movie.title ? `<p style="color: var(--text-muted); margin-bottom: 1rem;">${movie.original_title}</p>` : ''}
            <div class="modal-meta">
                <div class="modal-rating">
                    <span class="star-icon">★</span>
                    <span>${rating}</span>
                </div>
                <span>📅 ${releaseDate}</span>
                <span>⏱️ ${runtime}</span>
            </div>
            <div style="margin-bottom: 1rem;">
                <strong style="color: var(--text-primary);">장르:</strong> 
                <span style="color: var(--text-secondary);">${genres}</span>
            </div>
            <p class="modal-overview">${movie.overview || '줄거리 정보가 없습니다.'}</p>
        </div>
    `;
    
    movieModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close Movie Modal
function closeModal() {
    movieModal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Close modal on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && movieModal.classList.contains('active')) {
        closeModal();
    }
});

// Format Date
function formatDate(dateString) {
    if (!dateString) return '정보 없음';
    
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    
    return `${year}.${month}.${day}`;
}

// Update Movie Count
function updateMovieCount(count) {
    movieCount.textContent = `총 ${count}개의 영화`;
}

// Loading State
function showLoading() {
    loading.classList.remove('hidden');
    moviesGrid.style.display = 'none';
    errorMessage.classList.remove('visible');
}

function hideLoading() {
    loading.classList.add('hidden');
    moviesGrid.style.display = 'grid';
}

// Error State
function showError() {
    errorMessage.classList.add('visible');
    moviesGrid.style.display = 'none';
}

// Scroll Effect for Header
function setupScrollEffect() {
    let lastScroll = 0;
    
    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 100) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        lastScroll = currentScroll;
    });
}

// Smooth Scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});
