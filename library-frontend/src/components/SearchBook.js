import React, { useState } from 'react';
import { bookService } from '../services/api';

const SearchBook = ({ onSearchResults }) => {
  const [searchType, setSearchType] = useState('title');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      onSearchResults([]); // Show empty results for empty query
      return;
    }

    setLoading(true);
    setError('');

    try {
      console.log(`Searching by ${searchType} for:`, searchQuery);
      
      let response;
      if (searchType === 'title') {
        console.log('Calling searchByTitle API');
        response = await bookService.searchByTitle(searchQuery.trim());
      } else {
        console.log('Calling searchByAuthor API');
        response = await bookService.searchByAuthor(searchQuery.trim());
      }
      
      console.log('Search response:', response);
      console.log('Search response data:', response.data);
      
      if (onSearchResults) {
        console.log('Calling onSearchResults with data:', response.data);
        onSearchResults(response.data || []);
      } else {
        console.error('onSearchResults callback is not defined!');
      }
      
    } catch (err) {
      console.error('Search error details:', err);
      console.error('Error response:', err.response);
      
      let errorMessage = 'Search failed';
      if (err.response) {
        errorMessage = `Search failed: ${err.response.status}`;
        if (err.response.data?.error) {
          errorMessage += ` - ${err.response.data.error}`;
        }
      } else if (err.request) {
        errorMessage = 'Search failed: No response from server. Check if backend is running.';
      } else {
        errorMessage = `Search failed: ${err.message}`;
      }
      
      setError(errorMessage);
      onSearchResults([]); // Clear previous results on error
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setSearchQuery('');
    setError('');
    if (onSearchResults) {
      onSearchResults(null);
    }
  };

  return (
    <div className="search-book">
      <h2>Search Books</h2>
      <form onSubmit={handleSearch} className="search-form">
        <div className="search-controls">
          <select 
            value={searchType} 
            onChange={(e) => setSearchType(e.target.value)}
            className="search-type"
            disabled={loading}
          >
            <option value="title">By Title</option>
            <option value="author">By Author</option>
          </select>
          
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Enter ${searchType} to search...`}
            className="search-input"
            required
            disabled={loading}
          />
          
          <button 
            type="submit" 
            disabled={loading || !searchQuery.trim()} 
            className="btn-search"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
          
          <button 
            type="button" 
            onClick={handleClear} 
            className="btn-clear"
            disabled={loading}
          >
            Clear
          </button>
        </div>
        
        {error && <div className="error">{error}</div>}
      </form>
    </div>
  );
};

export default SearchBook;