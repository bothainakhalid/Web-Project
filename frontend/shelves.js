const shelfNames = { want: 'Want to Read', reading: 'Reading', read: 'Read' }; 

async function loadStats() { 
    const statsText = document.getElementById('statsText'); 
    const goalBar = document.getElementById('goalBar'); 

    try { 
        const res = await fetch(`${API}/shelves/stats`, { method: 'GET', credentials: 'include' }); 

        if (res.status === 401 || res.status === 403) { 
            window.location.href = 'login.html'; 
            return; 
        }

        const data = await res.json(); 
        const s = data.data; 

        statsText.textContent = `${s.year}: ${s.booksFinished} book(s) finished, ${s.pagesRead} pages read. Goal: ${s.goal} book(s).`; 
        const percent = s.goal > 0 ? Math.min(100, (s.booksFinished / s.goal) * 100) : 0; 
        goalBar.style.width = percent + '%'; 
        document.getElementById('goalInput').value = s.goal; 
    } catch (error) { 
        statsText.textContent = 'Cannot connect to server. Is the backend running?'; 
    }
}

async function saveGoal() { 
    const goalMsg = document.getElementById('goalMsg'); 
    const goal = Number(document.getElementById('goalInput').value); 

    try { 
        const res = await fetch(`${API}/shelves/goal`, { 
            method: 'PUT', 
            headers: { 'Content-Type': 'application/json' }, 
            credentials: 'include', 
            body: JSON.stringify({ goal })
        });
        const data = await res.json().catch(() => ({})); 

        goalMsg.className = res.ok ? 'success' : 'error'; 
        goalMsg.textContent = data.message || 'Something went wrong'; 
        if (res.ok) loadStats(); 
    } catch (error) { 
        goalMsg.className = 'error'; 
        goalMsg.textContent = 'Could not connect to server.'; 
    }
}

async function loadShelf(status) { 
    const result = document.getElementById('result'); 
    result.innerHTML = '<p class="placeholder">Loading your shelves...</p>'; 

    try { 
        const res = await fetch(`${API}/shelves?status=${encodeURIComponent(status || '')}`, { method: 'GET', credentials: 'include' }); 

        if (res.status === 401 || res.status === 403) { 
            window.location.href = 'login.html'; 
            return; 
        }

        const data = await res.json(); 

        if (!res.ok) { 
            throw new Error(data.message || 'Failed to load shelves'); 
        }

        if (data.data.length === 0) { 
            result.innerHTML = '<p class="placeholder">No books here yet. Find some on the <a href="index.html">home page</a>.</p>'; 
            return; 
        }

        result.innerHTML = ''; 

        data.data.forEach(item => { 
            const percent = Math.round((item.PAGES_READ / item.TOTAL_PAGES) * 100); 
            const id = Number(item.BOOK_ID); 

            const card = document.createElement('div'); 
            card.className = 'book-card'; 
            card.innerHTML = `
                <h3>${esc(item.TITLE)}</h3>
                <p><strong>Author:</strong> ${esc(item.AUTHOR)}</p>
                <p><strong>Shelf:</strong> ${esc(shelfNames[item.STATUS])}</p>
                <p>${esc(item.PAGES_READ)} / ${esc(item.TOTAL_PAGES)} pages (${percent}%)</p>
                <div class="progress"><div class="progress-fill" style="width:${percent}%"></div></div>
                <select id="status-${id}">
                    <option value="want" ${item.STATUS === 'want' ? 'selected' : ''}>Want to Read</option>
                    <option value="reading" ${item.STATUS === 'reading' ? 'selected' : ''}>Reading</option>
                    <option value="read" ${item.STATUS === 'read' ? 'selected' : ''}>Read</option>
                </select>
                <button onclick="moveBook(${id})">Move</button>
                <br>
                <input type="number" id="pages-${id}" min="0" max="${Number(item.TOTAL_PAGES)}" placeholder="Pages read">
                <button onclick="updatePages(${id})">Update Pages</button>
                <br>
                <button onclick="removeBook(${id})">Remove</button>
                <a href="book.html?id=${id}">View book</a>
            `; 
            result.appendChild(card); 
        });

    } catch (error) { 
        const msg = error instanceof TypeError 
            ? 'Cannot connect to server. Is the backend running?' 
            : error.message; 
        result.innerHTML = `<p class="error">${esc(msg)}</p>`; 
    }
}

async function sendUpdate(bookId, body) { 
    try { 
        const res = await fetch(`${API}/shelves/${bookId}`, { 
            method: 'PUT', 
            headers: { 'Content-Type': 'application/json' }, 
            credentials: 'include', 
            body: JSON.stringify(body) 
        });
        const data = await res.json().catch(() => ({})); 

        if (!res.ok) alert(data.message || 'Something went wrong'); 

        loadShelf(''); 
        loadStats(); 
    } catch (error) { 
        alert('Could not connect to server.'); 
    }
}

function moveBook(bookId) { 
    const status = document.getElementById(`status-${bookId}`).value; 
    sendUpdate(bookId, { status }); 
}

function updatePages(bookId) { 
    const pages = document.getElementById(`pages-${bookId}`).value; 
    if (pages === '') return; 
    sendUpdate(bookId, { pagesRead: Number(pages) }); 
}

async function removeBook(bookId) { 
    if (!confirm('Remove this book from your shelves?')) return; 

    try { 
        const res = await fetch(`${API}/shelves/${bookId}`, { method: 'DELETE', credentials: 'include' }); 
        if (res.ok) { 
            loadShelf(''); 
            loadStats(); 
        }
    } catch (error) { 
        alert('Could not connect to server.'); 
    }
}

loadStats(); 
loadShelf(''); 
