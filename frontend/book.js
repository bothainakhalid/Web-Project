const bookId = new URLSearchParams(window.location.search).get('id');
let me = null; 
let reviews = []; 
let editingReviewId = null; 

async function loadMe() {
    try { 
        const res = await fetch(`${API}/auth/me`, { method: 'GET', credentials: 'include' }); 
        if (res.ok) { 
            const data = await res.json(); 
            me = data.user; 
        }
    } catch (error) { 
        me = null; 
    }
}
async function loadBook() { 
    const bookInfo = document.getElementById('bookInfo'); 

    try { 
        const res = await fetch(`${API}/books/${Number(bookId)}`, { method: 'GET', credentials: 'include' }); 
        const data = await res.json(); 

        if (!res.ok) { 
            throw new Error(data.message || 'Failed to load book'); 
        }

        const book = data.data; 
        reviews = book.reviews; 

        bookInfo.innerHTML = `
            <h2>${esc(book.TITLE)}</h2>
            <p><strong>Author:</strong> ${esc(book.AUTHOR)}</p>
            <p><strong>Genre:</strong> ${esc(book.GENRE)}</p>
            <p><strong>Pages:</strong> ${esc(book.TOTAL_PAGES)}</p>
            <p><strong>Average rating:</strong> ${book.AVG_RATING ? esc(book.AVG_RATING) + ' / 5' : 'No ratings yet'}</p>
            <p>${esc(book.DESCRIPTION)}</p>
        `; 

        document.getElementById('memberArea').style.display = me ? 'block' : 'none'; 
        document.getElementById('guestArea').style.display = me ? 'none' : 'block'; 
        renderReviews();

    } catch (error) { 
        const msg = error instanceof TypeError 
            ? 'Cannot connect to server. Is the backend running?'
            : error.message; 
        bookInfo.innerHTML = `<p class="error">${esc(msg)}</p>`; 
    }
}

function renderReviews() { 
    const list = document.getElementById('reviewsList'); 

    if (reviews.length === 0) { 
        list.innerHTML = '<p class="placeholder">No reviews yet.</p>';
        return; 
    }

    list.innerHTML = ''; 

    reviews.forEach(r => { 
        const card = document.createElement('div'); 
        card.className = 'review-card'; 

        let buttons = ''; 
        if (me && me.ID === r.USER_ID) { 
            buttons = `<button onclick="editReview(${Number(r.ID)})">Edit</button>
                       <button onclick="deleteReview(${Number(r.ID)})">Delete</button>`; 
        } else if (me && me.ROLE === 'admin') { 
            buttons = `<button onclick="deleteReview(${Number(r.ID)})">Delete</button>`; 
        }

        card.innerHTML = `
            <p><strong>${esc(r.USERNAME)}</strong> rated it ${esc(r.RATING)} / 5</p>
            <p>${esc(r.COMMENT)}</p>
            ${buttons}
        `; 
        list.appendChild(card); 
    });
}
async function addToShelf() { 
    const shelfMsg = document.getElementById('shelfMsg'); 
    const status = document.getElementById('shelfStatus').value; 

    try {
        const res = await fetch(`${API}/shelves`, { 
            method: 'POST', 
            headers: { 'Content-Type': 'application/json' }, 
            credentials: 'include', 
            body: JSON.stringify({ bookId: Number(bookId), status }) 
        });
        const data = await res.json().catch(() => ({})); 

        shelfMsg.className = res.ok ? 'success' : 'error'; 
        shelfMsg.textContent = data.message || 'Something went wrong'; 
    } catch (error) { 
        shelfMsg.className = 'error'; 
        shelfMsg.textContent = 'Could not connect to server.';
    }
}
function editReview(id) { 
    const review = reviews.find(r => r.ID === id); 
    if (!review) return; 

    editingReviewId = id; 
    document.getElementById('reviewRating').value = String(review.RATING); 
    document.getElementById('reviewComment').value = review.COMMENT || ''; 
    document.getElementById('reviewTitle').textContent = 'Edit your review'; 
    document.getElementById('reviewComment').focus(); 
}

async function saveReview() { 
    const reviewMsg = document.getElementById('reviewMsg'); 
    const rating = Number(document.getElementById('reviewRating').value); 
    const comment = document.getElementById('reviewComment').value.trim(); 

    const url = editingReviewId ? `${API}/reviews/${editingReviewId}` : `${API}/reviews`; 
    const method = editingReviewId ? 'PUT' : 'POST'; 
    const body = editingReviewId ? { rating, comment } : { bookId: Number(bookId), rating, comment }; 

    try { 
        const res = await fetch(url, { 
            method, 
            headers: { 'Content-Type': 'application/json' }, 
            credentials: 'include', 
            body: JSON.stringify(body) 
        });
        const data = await res.json().catch(() => ({})); 

        reviewMsg.className = res.ok ? 'success' : 'error'; 
        reviewMsg.textContent = data.message || 'Something went wrong'; 

        if (res.ok) { 
            editingReviewId = null; 
            document.getElementById('reviewComment').value = ''; 
            document.getElementById('reviewTitle').textContent = 'Write a review'; 
            loadBook(); 
        }
    } catch (error) { 
        reviewMsg.className = 'error'; 
        reviewMsg.textContent = 'Could not connect to server.'; 
    }
}

async function deleteReview(id) { 
    if (!confirm('Delete this review?')) return; 

    try { 
        const res = await fetch(`${API}/reviews/${id}`, { method: 'DELETE', credentials: 'include' }); 
        if (res.ok) loadBook(); 
    } catch (error) { 
        console.error('Error deleting review:', error); 
    }
}
async function init() { 
    await loadMe(); 
    await loadBook(); 
}
init(); 
