import React from "react";
import { SlidersHorizontal } from "lucide-react";
import "../jobStyles/Filters.css";

const Filters = ({
  categories = [],
  jobTypes = [],
  selectedFilters,
  onFilterChange,
  onClear,
  activeCount = 0,
}) => {
  return (
    <aside className="filters-container" aria-label="Filter jobs">
      <div className="filters-head">
        <h3>
          <SlidersHorizontal size={18} aria-hidden="true" />
          Filters
        </h3>
        {activeCount > 0 && onClear && (
          <button type="button" className="filters-clear" onClick={onClear}>
            Clear all
          </button>
        )}
      </div>

      <div className="filter-section">
        <h4>Category</h4>
        <ul className="filter-list">
          {categories.map((category) => {
            const value = category.id.toString();
            const checked = selectedFilters.categories.includes(value);
            return (
              <li key={category.id}>
                <label className={checked ? "is-checked" : ""}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onFilterChange("categories", value)}
                  />
                  <span>{category.name}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="filter-section">
        <h4>Job Type</h4>
        <ul className="filter-list">
          {jobTypes.map((type) => {
            const checked = selectedFilters.jobTypes.includes(type);
            return (
              <li key={type}>
                <label className={checked ? "is-checked" : ""}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onFilterChange("jobTypes", type)}
                  />
                  <span>{type}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
};

export default Filters;
