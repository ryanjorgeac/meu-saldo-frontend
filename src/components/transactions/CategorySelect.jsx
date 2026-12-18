import React from "react";
import Select from "react-select";
import "./CategorySelect.css";

function CategorySelect({
  selectedCategories,
  onChange,
  placeholder = "Categoria",
  options = [],
}) {
  return (
    <Select
      isMulti
      aria-label={placeholder}
      value={selectedCategories}
      onChange={onChange}
      options={options}
      placeholder={placeholder}
      classNamePrefix="category-select"
      className="category-select-container category-filter"
      hideSelectedOptions={false}
      menuPortalTarget={typeof document !== "undefined" ? document.body : null}
      menuPosition="fixed"
      styles={{ menuPortal: (base) => ({ ...base, zIndex: 1300 }) }}
    />
  );
}

export default CategorySelect;
