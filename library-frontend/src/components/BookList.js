import React, { useState, useEffect } from 'react';
import { bookService } from '../services/api';

const BookList = ({ onEdit, refresh, searchResults, clearSearchResults, onBookDeleted }) => {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [deletingId, setDeletingId] = useState(null);

    useEffect(() => {
        fetchBooks();
    }, [refresh]);

    const fetchBooks = async () => {
        try {
            setLoading(true);
            setError('');
            console.log('📚 Fetching books...');
            
            const response = await bookService.getAllBooks();
            console.log('✅ Books data received:', response.data);
            
            setBooks(response.data);
        } catch (err) {
            console.error('❌ Error fetching books:', err);
            let errorMessage = 'Failed to fetch books';
            
            if (err.response) {
                errorMessage = `Server error: ${err.response.status}`;
            } else if (err.request) {
                errorMessage = 'Cannot connect to server. Make sure Spring Boot is running on port 8080.';
            } else {
                errorMessage = `Error: ${err.message}`;
            }
            
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (bookId, bookTitle) => {
        if (!window.confirm(`Are you sure you want to delete "${bookTitle}"?`)) {
            return;
        }

        setDeletingId(bookId);
        try {
            await bookService.deleteBook(bookId);
            console.log('✅ Book deleted successfully');
            // Refresh the book list after deletion
            await fetchBooks();
            // Notify parent component about deletion
            if (onBookDeleted) {
                onBookDeleted();
            }
        } catch (err) {
            console.error('❌ Error deleting book:', err);
            alert('Failed to delete book. Please try again.');
        } finally {
            setDeletingId(null);
        }
    };

    const displayBooks = searchResults || books;

    // Debug logging to see what's being displayed
    console.log('🔍 BookList - searchResults:', searchResults);
    console.log('📖 BookList - books:', books);
    console.log('🎯 BookList - displayBooks:', displayBooks);

    if (loading && !searchResults) {
        return (
            <div className="loading">
                <h2>All Books</h2>
                <p>Loading books...</p>
            </div>
        );
    }

    if (error && !searchResults) {
        return (
            <div className="error-container">
                <h2>All Books</h2>
                <div className="error">{error}</div>
                <button onClick={fetchBooks} className="btn-retry">
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="book-list">
            <div className="list-header">
                <h2>{searchResults ? `Search Results (${displayBooks.length} found)` : 'All Books'}</h2>
                {searchResults && (
                    <button onClick={clearSearchResults} className="btn-clear">
                        Show All Books
                    </button>
                )}
            </div>
            
            {displayBooks.length === 0 ? (
                <div className="no-books">
                    {searchResults ? (
                        <>
                            <p>No books found matching your search criteria.</p>
                            <p>Try different search terms or <button onClick={clearSearchResults} className="btn-link">show all books</button>.</p>
                        </>
                    ) : (
                        <>
                            <p>No books found in the library.</p>
                            <p>Click "Add Book" to add some books!</p>
                        </>
                    )}
                </div>
            ) : (
                <div className="books-container">
                    <p>Total books: {displayBooks.length}</p>
                    <table className="books-table">
                        <thead>
                            <tr>
                                <th>Title</th>
                                <th>Author</th>
                                <th>ISBN</th>
                                <th>Year</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {displayBooks.map(book => (
                                <tr key={book.id}>
                                    <td>{book.title}</td>
                                    <td>{book.author}</td>
                                    <td>{book.isbn}</td>
                                    <td>{book.publicationYear}</td>
                                    <td>
                                        <span className={`status ${book.available ? 'available' : 'borrowed'}`}>
                                            {book.available ? 'Available' : 'Borrowed'}
                                        </span>
                                    </td>
                                    <td className="actions">
                                        <button 
                                            onClick={() => onEdit(book)} 
                                            className="btn-edit"
                                            disabled={deletingId === book.id}
                                        >
                                            Edit
                                        </button>
                                        <button 
                                            onClick={() => handleDelete(book.id, book.title)} 
                                            className="btn-delete"
                                            disabled={deletingId === book.id}
                                        >
                                            {deletingId === book.id ? 'Deleting...' : 'Delete'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default BookList;