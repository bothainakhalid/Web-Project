let books = []; 
let editingBookId = null; 

async function checkAdmin() { 
    try { 
        const res = await fetch(`${API}/auth/me`, { method: 'GET', credentials: 'include' }); 

        if (!res.ok) { 
            window.location.href = 'login.html'; 
            return false; 
        }

        const data = await res.json(); 

        if (data.user.ROLE !== 'admin') { 
            window.location.href = 'home.html'; 
            return false; 
        }

        return true; 
    } catch (error) { 
        document.getElementById('bookMsg').textContent = 'Cannot connect to server.'; 
        return false; 
    }
}

async function loadBooks() { 
    const list = document.getElementById('booksList'); 

    try { 
        const res = await fetch(`${API}/books`, { method: 'GET', credentials: 'include' }); 
        const data = await res.json(); 
        books = data.data; 

        list.innerHTML = ''; 

        books.forEach(book => { 
            const card = document.createElement('div'); 
            card.className = 'book-card'; 
            card.innerHTML = `
                <h3>${esc(book.TITLE)}</h3>
                <p>${esc(book.AUTHOR)} - ${esc(book.GENRE)}</p>
                <p>${esc(book.TOTAL_PAGES)} pages</p>
                <button onclick="editBook(${Number(book.ID)})">Edit</button>
                <button onclick="deleteBook(${Number(book.ID)})">Delete</button>
            `; 
            list.appendChild(card); 
        });
    } catch (error) { 
        list.innerHTML = '<p class="error">Cannot load books.</p>'; 
    }
}

function editBook(id) { 
    const book = books.find(b => b.ID === id); 
    if (!book) return; 

    editingBookId = id; 
    document.getElementById('bookTitle').value = book.TITLE; 
    document.getElementById('bookAuthor').value = book.AUTHOR; 
    document.getElementById('bookGenre').value = book.GENRE; 
    document.getElementById('bookPages').value = book.TOTAL_PAGES; 
    document.getElementById('bookDescription').value = book.DESCRIPTION || ''; 
    document.getElementById('bookFormTitle').textContent = 'Edit Book'; 
    window.scrollTo(0, 0); 
}

function resetBookForm() { 
    editingBookId = null; 
    document.getElementById('bookTitle').value = ''; 
    document.getElementById('bookAuthor').value = ''; 
    document.getElementById('bookGenre').value = ''; 
    document.getElementById('bookPages').value = ''; 
    document.getElementById('bookDescription').value = ''; 
    document.getElementById('bookFormTitle').textContent = 'Add a Book'; 
}

async function saveBook() { 
    const bookMsg = document.getElementById('bookMsg'); 
    const body = { 
        title: document.getElementById('bookTitle').value.trim(), 
        author: document.getElementById('bookAuthor').value.trim(), 
        genre: document.getElementById('bookGenre').value.trim(), 
        description: document.getElementById('bookDescription').value.trim(), 
        totalPages: Number(document.getElementById('bookPages').value) 
    };

    const url = editingBookId ? `${API}/books/${editingBookId}` : `${API}/books`; 
    const method = editingBookId ? 'PUT' : 'POST'; 

    try { 
        const res = await fetch(url, { 
            method, 
            headers: { 'Content-Type': 'application/json' }, 
            credentials: 'include', 
            body: JSON.stringify(body) 
        });
        const data = await res.json().catch(() => ({})); 

        bookMsg.className = res.ok ? 'success' : 'error'; 
        bookMsg.textContent = data.message || 'Something went wrong'; 

        if (res.ok) { 
            resetBookForm(); 
            loadBooks(); 
        }
    } catch (error) { 
        bookMsg.className = 'error'; 
        bookMsg.textContent = 'Could not connect to server.'; 
    }
}

async function deleteBook(id) { 
    if (!confirm('Delete this book? Its shelves and reviews will be deleted too.')) return; 

    try { 
        const res = await fetch(`${API}/books/${id}`, { method: 'DELETE', credentials: 'include' }); 
        if (res.ok) loadBooks(); 
    } catch (error) { 
        console.error('Error deleting book:', error); 
    }
}

async function loadUsers() { 
    const list = document.getElementById('usersList'); 

    try { 
        const res = await fetch(`${API}/users`, { method: 'GET', credentials: 'include' }); 
        const data = await res.json(); 

        list.innerHTML = ''; 

        data.data.forEach(user => { 
            const card = document.createElement('div'); 
            card.className = 'book-card'; 
            const button = user.BANNED 
                ? `<button onclick="setBan(${Number(user.ID)}, 'unban')">Unban</button>` 
                : `<button onclick="setBan(${Number(user.ID)}, 'ban')">Ban</button>`; 
            card.innerHTML = `
                <h3>${esc(user.USERNAME)}</h3>
                <p>${esc(user.EMAIL)}</p>
                <p>Role: ${esc(user.ROLE)} - ${user.BANNED ? 'Banned' : 'Active'}</p>
                ${button}
            `; 
            list.appendChild(card); 
        });
    } catch (error) { 
        list.innerHTML = '<p class="error">Cannot load users.</p>'; 
    }
}

async function setBan(id, action) { 
    try { 
        const res = await fetch(`${API}/users/${id}/${action}`, { method: 'PUT', credentials: 'include' }); 
        if (res.ok) loadUsers(); 
    } catch (error) { 
        console.error('Error changing ban status:', error); 
    }
}

async function init() { 
    const isAdmin = await checkAdmin(); 
    if (!isAdmin) return; 
    loadBooks(); 
    loadUsers(); 
}

init(); 
