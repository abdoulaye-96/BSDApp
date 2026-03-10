import { useState, useEffect } from 'react'
import './SearchBar.css'

const SearchBar = ({ onSearch, placeholder = 'Rechercher...', value: externalValue = null }) => {
  const [query, setQuery] = useState(externalValue || '')

  // Synchroniser avec la valeur externe si fournie
  useEffect(() => {
    if (externalValue !== null) {
      setQuery(externalValue)
    }
  }, [externalValue])
  
  // Log quand la query change
  useEffect(() => {
    console.log('[SearchBar] Query changé:', query)
  }, [query])

  const handleSubmit = (e) => {
    e.preventDefault()
    console.log('[SearchBar] Formulaire soumis avec query:', query)
    onSearch(query)
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        className="search-input"
      />
      <button type="submit" className="search-button">
        🔍
      </button>
    </form>
  )
}

export default SearchBar

