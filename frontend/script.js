async function getBooks() { 
    const result = document.getElementById('result'); 
    const search = document.getElementById('searchInput').value.trim(); 
    const genre = document.getElementById('genreInput').value.trim(); 
    result.innerHTML = '<p class="placeholder">Loading books...</p>'; 

    try { 
        const response = await fetch(`${API}/books?search=${encodeURIComponent(search)}&genre=${encodeURIComponent(genre)}`, { 
            method: 'GET', 
            credentials: 'include' 
        });

        const data = await response.json(); 

        if (!response.ok) { 
            throw new Error(data.message || 'Failed to fetch books');
        }

        if (!data.data || data.data.length === 0) { 
            result.innerHTML = '<p class="placeholder">No books found.</p>'; 
            return; 
        }

        result.innerHTML = ''; 

        data.data.forEach(book => { 
            const card = document.createElement('div'); 
            card.className = 'book-card'; 
            card.innerHTML = ` 
                <h3>${esc(book.TITLE)}</h3>
                <p><strong>Author:</strong> ${esc(book.AUTHOR)}</p>
                <p><strong>Genre:</strong> ${esc(book.GENRE)}</p>
                <p><strong>Pages:</strong> ${esc(book.TOTAL_PAGES)}</p>
                <p class="rating">${book.AVG_RATING ? esc(book.AVG_RATING) + ' / 5' : 'No ratings yet'}</p>
                <a href="book.html?id=${Number(book.ID)}">View book</a>
            `; 
            result.appendChild(card); 
        });

    } catch (error) { 
        const msg = error instanceof TypeError 
            ? 'Cannot connect to server. Is the backend running?' 
            : error.message; 
        result.innerHTML = `<p class="error">${esc(msg)}</p>`;
        console.error('Error fetching books:', error);
    }
}
