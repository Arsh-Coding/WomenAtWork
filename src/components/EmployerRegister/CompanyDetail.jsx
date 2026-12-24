import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { updateUserProfile } from "../../services/slices/profileSlice";
import {
  fetchCompanyById,
  createOrUpdateCompany,
} from "../../services/slices/companySlice";
import {
  httpGet,
  getCountries,
  getStatesByCountry,
  getCitiesByState,
} from "../../services/api";
import { URLS } from "../../services/urls";
import "./employerForms.css";

// Loads a dropdown list sorted by name; returns a cleanup that ignores a
// response arriving after the selection has changed.
const loadOptions = (request, nameKey, setOptions) => {
  let active = true;
  request
    .then((data) => {
      if (!active) return;
      const list = Array.isArray(data) ? data : [];
      setOptions(
        [...list].sort((a, b) => a[nameKey].localeCompare(b[nameKey]))
      );
    })
    .catch((error) => console.error("Error loading options:", error));
  return () => {
    active = false;
  };
};

const CompanyForm = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.profile);
  const { companyDetails } = useSelector((state) => state.company);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    companyId: "",
    companyName: "",
    companyDescription: "",
    companyEmail: "",
    companyWebsite: "",
    companySize: "",
    companyAddress: "",
    companyCountry: "",
    companyState: "",
    companyCity: "",
    companyIndustry: "",
  });
  const [categories, setCategories] = useState([]);
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);

  // const handleChange = (e) => {
  //   setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  // };

  // 🔁 Fetch and prefill data
  useEffect(() => {
    const userCompanyId = user?.companyDetails?.companyId;
    if (userCompanyId) {
      dispatch(fetchCompanyById(userCompanyId));
    }
  }, [dispatch, user]);

  // 🧠 Prefill: what the employer entered at signup fills the empty fields,
  // then the saved company record (if there is one) takes over
  useEffect(() => {
    setFormData((prevData) => {
      const next = { ...prevData };
      const signupDetails = {
        companyEmail: user?.role === "employer" ? user.email : "",
        ...user?.companyDetails,
      };
      Object.keys(prevData).forEach((name) => {
        if (!next[name] && signupDetails[name]) {
          next[name] = signupDetails[name];
        }
      });
      return { ...next, ...companyDetails };
    });
  }, [user, companyDetails]);

  // same list as "Area of Expertise"
  useEffect(
    () => loadOptions(httpGet(URLS.categories), "name", setCategories),
    []
  );

  useEffect(() => loadOptions(getCountries(), "country_name", setCountries), []);

  const { companyCountry, companyState } = formData;

  useEffect(() => {
    setStates([]);
    if (!companyCountry) return;
    return loadOptions(
      getStatesByCountry(companyCountry),
      "state_name",
      setStates
    );
  }, [companyCountry]);

  useEffect(() => {
    setCities([]);
    if (!companyState) return;
    return loadOptions(getCitiesByState(companyState), "city_name", setCities);
  }, [companyState]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // Changing a level clears the ones below it. companyAddress keeps the
  // readable version, e.g. "Zirakpur, Punjab, India".
  const handleLocationChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "companyCountry") next.companyState = "";
      if (name !== "companyCity") next.companyCity = "";

      const country = countries.find(
        (c) => c.country_id === next.companyCountry
      );
      const state = states.find((s) => s.state_id === next.companyState);
      next.companyAddress = [
        next.companyCity,
        state?.state_name,
        country?.country_name,
      ]
        .filter(Boolean)
        .join(", ");
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const companyData = {
        ...formData,
        createdBy: user._id,
      };

      await dispatch(createOrUpdateCompany(companyData)).unwrap();

      const updatedProfile = {
        ...user,
        companyDetails: companyData,
      };

      await dispatch(updateUserProfile(updatedProfile)).unwrap();

      alert("Company details saved successfully!");
      navigate("/");
    } catch (error) {
      alert("Failed to save company: " + error);
    }
  };

  const fields = [
    { label: "Company Id", name: "companyId" },
    { label: "Company Name", name: "companyName" },
    { label: "Company Description", name: "companyDescription" },
    { label: "Company Email", name: "companyEmail" },
    { label: "Company Website", name: "companyWebsite" },
    { label: "Company Size", name: "companySize" },
    { label: "Company Industry", name: "companyIndustry" },
  ];

  return (
    <form onSubmit={handleSubmit} className="emp-form">
      <div className="emp-form-head">
        <h2>Company Information</h2>
        <p>Fields marked * are required.</p>
      </div>
      <div className="emp-form-grid">
        {fields.map(({ label, name }) => {
          const required = name === "companyId" || name === "companyName";
          const isLong = name === "companyDescription";
          return (
            <div
              key={name}
              className={`emp-field${isLong ? " emp-field--full" : ""}`}
            >
              <label htmlFor={name}>
                {label}
                {required && <span aria-hidden="true"> *</span>}
              </label>
              {isLong ? (
                <textarea
                  id={name}
                  name={name}
                  rows={4}
                  value={formData[name] ?? ""}
                  onChange={handleChange}
                />
              ) : name === "companyIndustry" ? (
                <select
                  id={name}
                  name={name}
                  value={formData[name] ?? ""}
                  onChange={handleChange}
                >
                  <option value="">Select your company industry</option>
                  {/* keep an older saved value that isn't in the list */}
                  {formData[name] &&
                    !categories.some((c) => c.name === formData[name]) && (
                      <option value={formData[name]}>{formData[name]}</option>
                    )}
                  {categories.map((category) => (
                    <option key={category.id} value={category.name}>
                      {category.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  id={name}
                  name={name}
                  value={formData[name] ?? ""}
                  onChange={handleChange}
                  required={required}
                />
              )}
            </div>
          );
        })}

        <fieldset className="emp-location emp-field--full">
          <legend>Company Address</legend>
          <div className="emp-location-grid">
            <select
              name="companyCountry"
              aria-label="Country"
              value={formData.companyCountry ?? ""}
              onChange={handleLocationChange}
            >
              <option value="">Select Country</option>
              {countries.map((c) => (
                <option key={c.country_id} value={c.country_id}>
                  {c.country_name}
                </option>
              ))}
            </select>
            <select
              name="companyState"
              aria-label="State"
              value={formData.companyState ?? ""}
              onChange={handleLocationChange}
              disabled={!formData.companyCountry}
            >
              <option value="">Select State</option>
              {states.map((s) => (
                <option key={s.state_id} value={s.state_id}>
                  {s.state_name}
                </option>
              ))}
            </select>
            <select
              name="companyCity"
              aria-label="City"
              value={formData.companyCity ?? ""}
              onChange={handleLocationChange}
              disabled={!formData.companyState}
            >
              <option value="">Select City</option>
              {cities.map((city) => (
                <option key={city.city_id} value={city.city_name}>
                  {city.city_name}
                </option>
              ))}
            </select>
          </div>
          {/* address typed before the dropdowns existed */}
          {formData.companyAddress && !formData.companyCountry && (
            <p className="emp-hint">
              Current address: {formData.companyAddress}. Select a country,
              state and city to replace it.
            </p>
          )}
        </fieldset>
      </div>
      <div className="emp-form-actions">
        <button type="submit" className="emp-form-submit">
          Save Company
        </button>
      </div>
    </form>
  );
};

export default CompanyForm;
