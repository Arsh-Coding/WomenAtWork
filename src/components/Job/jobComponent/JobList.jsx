import React, { useState, useEffect } from "react";
import { SearchX } from "lucide-react";
import JobCard from "./JobCard";
import Filters from "./Filters";
import { httpGet } from "../../../services/api";
import { URLS } from "../../../services/urls";
import "../jobStyles/JobList.css";

const JobList = ({
  initialJobs,
  page,
  setPage,
  filters,
  setFilters,
  searchFilters = {},
  categories = [],
  jobTypes = [],
}) => {
  const [totalJobs, setTotalJobs] = useState(0);
  const limit = 10;
  const [displayJobs, setDisplayJobs] = useState(initialJobs);
  const totalPages = Math.ceil(totalJobs / limit);

  const activeFilterCount = filters.categories.length + filters.jobTypes.length;

  useEffect(() => {
    setDisplayJobs(initialJobs);
  }, [initialJobs]);

  const handleFilterChange = (type, value) => {
    setFilters((prev) => {
      const updated = prev[type].includes(value)
        ? prev[type].filter((item) => item !== value)
        : [...prev[type], value];

      return { ...prev, [type]: updated };
    });
    setPage(1); // Reset page when filters change
  };

  const clearFilters = () => {
    setFilters({ categories: [], jobTypes: [] });
    setPage(1);
  };

  // The search box (keyword / location / area) and the sidebar filters
  // both narrow the same list, so send them together.
  const { keyword = "", location = "", categoryId = "" } = searchFilters;
  const searchLocation = Array.isArray(location) ? location.join(",") : location;

  useEffect(() => {
    const fetchFilteredJobs = async () => {
      try {
        const queryParams = new URLSearchParams();

        if (keyword) queryParams.append("keyword", keyword);
        if (searchLocation) queryParams.append("location", searchLocation);

        if (filters.categories.length > 0) {
          queryParams.append("categoryId", filters.categories.join(","));
        } else if (categoryId) {
          queryParams.append("categoryId", categoryId);
        }

        if (filters.jobTypes.length > 0) {
          queryParams.append("jobType", filters.jobTypes.join(","));
        }

        queryParams.append("offset", (page - 1) * limit);
        queryParams.append("limit", limit);

        const response = await httpGet(
          `${URLS.alljobs}?${queryParams.toString()}`
        );
        setDisplayJobs(Array.isArray(response?.jobs) ? response.jobs : []);
        setTotalJobs(response?.totalJobs || 0);
      } catch (error) {
        console.error("Failed to fetch filtered jobs", error);
      }
    };

    fetchFilteredJobs();
  }, [filters, page, keyword, searchLocation, categoryId]);

  const jobs = Array.isArray(displayJobs) ? displayJobs : [];

  return (
    <div className="job-list-main">
      <div className="job-list-container">
        <Filters
          categories={categories} // From the DB (/categories)
          jobTypes={jobTypes} // From the DB (/jobs/job-types)
          selectedFilters={filters}
          onFilterChange={handleFilterChange}
          onClear={clearFilters}
          activeCount={activeFilterCount}
        />
        <div className="job-list-wrapper">
          <div className="job-list-toolbar">
            <p>
              <strong>{totalJobs}</strong> {totalJobs === 1 ? "job" : "jobs"}{" "}
              found
              {keyword && (
                <>
                  {" "}
                  for <strong>&ldquo;{keyword}&rdquo;</strong>
                </>
              )}
            </p>
            {activeFilterCount > 0 && (
              <button className="clear-filters-btn" onClick={clearFilters}>
                Clear filters ({activeFilterCount})
              </button>
            )}
          </div>

          <div className="job-list">
            {jobs.length > 0 ? (
              jobs.map((job) => <JobCard key={job.id} job={job} />)
            ) : (
              <div className="job-list-empty">
                <SearchX size={36} aria-hidden="true" />
                <h4>No jobs match your search</h4>
                <p>Try removing a filter or searching with a different keyword.</p>
                {activeFilterCount > 0 && (
                  <button className="clear-filters-btn" onClick={clearFilters}>
                    Clear filters
                  </button>
                )}
              </div>
            )}
          </div>

          {totalPages > 1 && (
            <nav className="pagination" aria-label="Job results pages">
              <button
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                disabled={page === 1}
                aria-label="Previous page"
              >
                &lsaquo;
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(
                  (pageNum) =>
                    pageNum === 1 ||
                    pageNum === totalPages ||
                    Math.abs(pageNum - page) <= 1
                )
                .reduce((acc, curr, i, arr) => {
                  if (i > 0 && curr - arr[i - 1] > 1) acc.push("ellipsis");
                  acc.push(curr);
                  return acc;
                }, [])
                .map((item, i) =>
                  item === "ellipsis" ? (
                    <span key={`ellipsis-${i}`} className="ellipsis">
                      &hellip;
                    </span>
                  ) : (
                    <button
                      key={item}
                      onClick={() => setPage(item)}
                      className={page === item ? "active" : ""}
                      aria-current={page === item ? "page" : undefined}
                    >
                      {item}
                    </button>
                  )
                )}
              <button
                onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={page === totalPages}
                aria-label="Next page"
              >
                &rsaquo;
              </button>
            </nav>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobList;
