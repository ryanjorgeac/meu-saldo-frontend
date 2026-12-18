import React from "react";
import { FaSearch } from "react-icons/fa";
import "./SearchInput.css";

function SearchInput({
  value,
  onChange,
  name = "search",
  placeholder = "Buscar transação",
}) {
  return (
    <div className="search-box">
      <FaSearch className="search-icon" aria-hidden="true" />
      <input
        type="text"
        aria-label={placeholder}
        placeholder={placeholder}
        name={name}
        value={value}
        onChange={onChange}
      />
    </div>
  );
}

export default SearchInput;