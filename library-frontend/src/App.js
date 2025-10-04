import React, { useState, useEffect } from 'react';
import BookList from './components/BookList';
import AddBook from './components/AddBook';
import EditBook from './components/EditBook';
import SearchBook from './components/SearchBook';
import Login from './components/Login';
import './App.css';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [showRegister, setShowRegister] = useState(false);
  const [refresh, setRefresh] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [activeTab, setActiveTab] = useState('list');
  const [searchResults, setSearchResults] = useState(null);
  const [message, setMessage] = useState('');

  // Check if user is logged in on component mount
  useEffect(() => {
    const loggedIn = localStorage.getItem('isLoggedIn');
    const userData = localStorage.getItem('user');
    
    if (loggedIn === 'true' && userData) {
      setIsLoggedIn(true);
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleLogin = (userData) => {
    setIsLoggedIn(true);
    setUser(userData);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUser(null);
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('user');
    setActiveTab('list');
    setSearchResults(null);
  };

  const handleBookAdded = () => {
    setRefresh(!refresh);
    setActiveTab('list');
    setSearchResults(null);
    setMessage('Book added successfully!');
    setTimeout(() => setMessage(''), 3000);
  };

  const handleBookUpdated = () => {
    setRefresh(!refresh);
    setEditingBook(null);
    setActiveTab('list');
    setSearchResults(null);
    setMessage('Book updated successfully!');
    setTimeout(() => setMessage(''), 3000);
  };

  const handleBookDeleted = () => {
    setRefresh(!refresh);
    setMessage('Book deleted successfully!');
    setTimeout(() => setMessage(''), 3000);
  };

  const handleEdit = (book) => {
    setEditingBook(book);
    setActiveTab('edit');
  };

  const handleCancelEdit = () => {
    setEditingBook(null);
    setActiveTab('list');
  };

  // Handle search results - UPDATED FUNCTION
  const handleSearchResults = (results) => {
    console.log('App: Received search results:', results);
    setSearchResults(results);
    // Switch to list tab automatically when search completes
    setActiveTab('list');
  };

  // Clear search results
  const clearSearchResults = () => {
    console.log('App: Clearing search results');
    setSearchResults(null);
  };

  // If not logged in, show login page
  if (!isLoggedIn) {
    return (
      <div className="App">
        <header className="App-header">
          <h1>Library Management System</h1>
          <p>Please login to continue</p>
        </header>
        <Login 
          onLogin={handleLogin} 
          showRegister={showRegister}
          setShowRegister={setShowRegister}
        />
      </div>
    );
  }

  // If logged in, show main application
  return (
    <div className="App">
      <header className="App-header">
        <h1>Library Management System</h1>
        <div className="user-info">
          <span>Welcome, {user?.username}!</span>
          <button onClick={handleLogout} className="btn-logout">
            Logout
          </button>
        </div>
      </header>
      
      {/* Success Message Display */}
      {message && (
        <div className="message success">
          {message}
        </div>
      )}
      
      <nav className="main-nav">
        <button 
          onClick={() => { 
            setActiveTab('list'); 
            clearSearchResults();
          }}
          className={activeTab === 'list' ? 'active' : ''}
        >
          All Books
        </button>
        <button 
          onClick={() => {
            setActiveTab('add');
            clearSearchResults();
          }}
          className={activeTab === 'add' ? 'active' : ''}
        >
          Add Book
        </button>
        <button 
          onClick={() => setActiveTab('search')}
          className={activeTab === 'search' ? 'active' : ''}
        >
          Search
        </button>
      </nav>

      <main className="main-content">
        {activeTab === 'list' && (
          <BookList 
            onEdit={handleEdit} 
            refresh={refresh}
            searchResults={searchResults}
            clearSearchResults={clearSearchResults}
            onBookDeleted={handleBookDeleted}
          />
        )}
        
        {activeTab === 'add' && (
          <AddBook onBookAdded={handleBookAdded} />
        )}
        
        {activeTab === 'edit' && editingBook && (
          <EditBook 
            book={editingBook}
            onBookUpdated={handleBookUpdated}
            onCancel={handleCancelEdit}
          />
        )}
        
        {activeTab === 'search' && (
          <SearchBook onSearchResults={handleSearchResults} />
        )}
      </main>
    </div>
  );
}

export default App;