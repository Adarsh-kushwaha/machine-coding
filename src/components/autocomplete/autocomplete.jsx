import React, { useState, useRef, useEffect } from "react";

const Search = ({ query, onSearchChange, onClearSearch }) => {
  return (
    <div style={{ display: "flex" }}>
      <input
        placeholder="Search users..."
        value={query}
        onChange={(e) => onSearchChange(e.target.value)}
      />

      <button onClick={onClearSearch}>Clear</button>
    </div>
  );
};

const List = ({ suggestions, onSelectSuggestion }) => {
  function handleSuggestionClick(e) {
    const button = e.target.closest("button[data-name]");

    if (!button) return;

    onSelectSuggestion(button.dataset.name);
  }

  return (
    <div
      onClick={handleSuggestionClick}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "4px",
      }}
    >
      {suggestions.map((user) => (
        <button data-name={user.name} key={user.id}>
          {user.name}
        </button>
      ))}
    </div>
  );
};

const Autocomplete = ({ suggestions, onSearch }) => {
  const [query, setQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  const debounceTimer = useRef(null);

  function handleSearchChange(value) {
    setQuery(value);
    setShowSuggestions(true);

    clearTimeout(debounceTimer.current);

    debounceTimer.current = setTimeout(() => {
      onSearch(value);
    }, 500);
  }

  function handleSelectSuggestion(value) {
    clearTimeout(debounceTimer.current);

    setQuery(value);
    setShowSuggestions(false);
  }

  function handleClearSearch() {
    clearTimeout(debounceTimer.current);

    setQuery("");
    setShowSuggestions(false);
    onSearch("");
  }

  useEffect(() => {
    return () => clearTimeout(debounceTimer.current);
  }, []);

  return (
    <div>
      <h2>Autocomplete</h2>

      <Search
        query={query}
        onSearchChange={handleSearchChange}
        onClearSearch={handleClearSearch}
      />

      {query.length > 0 && showSuggestions && (
        <List
          suggestions={suggestions}
          onSelectSuggestion={handleSelectSuggestion}
        />
      )}
    </div>
  );
};

export default function App() {
  const [users, setUsers] = useState([]);

  async function searchUsers(query) {
    if (!query.trim()) {
      setUsers([]);
      return;
    }

    try {
      const response = await fetch(
        `https://dummyjson.com/users/search?q=${encodeURIComponent(query)}`
      );

      if (!response.ok) throw new Error("API failed");

      const data = await response.json();

      setUsers(
        data.users.map((user) => ({
          id: user.id,
          name: `${user.firstName} ${user.lastName}`,
        }))
      );
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <Autocomplete
      suggestions={users}
      onSearch={searchUsers}
    />
  );
}