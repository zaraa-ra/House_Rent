import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import useFetch from "../api/useFetch.js";
import PropertyCard from "../components/PropertyCard.jsx";
import { DataState } from "../components/Status.jsx";
import { plural } from "../format.js";

const FILTERS = ["keyword", "type", "furnishing", "bedrooms", "maxRent", "sort"];

export default function Home() {
  // The filters live in the URL, so a search can be shared or refreshed.
  const [params, setParams] = useSearchParams();
  const [keyword, setKeyword] = useState(params.get("keyword") ?? "");
  const { data, loading, error } = useFetch(`/properties?${params}`);
  useEffect(() => setKeyword(params.get("keyword") ?? ""), [params]);

  function change(name, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    if (name !== "page") next.delete("page");
    setParams(next);
  }
  const select = (name) => ({ value: params.get(name) ?? "", onChange: (e) => change(name, e.target.value) });
  const page = data?.page ?? 1;

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <h1>Find a home to rent, directly from its owner</h1>
          <p>Every owner is checked by an admin before a listing goes live.</p>
          <form className="search" role="search" onSubmit={(e) => { e.preventDefault(); change("keyword", keyword.trim()); }}>
            <input aria-label="Search by city, street or title" placeholder="City, street or title" value={keyword} onChange={(e) => setKeyword(e.target.value)} />
            <button className="btn accent">Search</button>
          </form>
        </div>
      </section>

      <section className="wrap page">
        <div className="filters">
          <label>Type
            <select {...select("type")}>
              <option value="">All types</option><option value="house">House</option><option value="apartment">Apartment</option>
              <option value="room">Room</option><option value="villa">Villa</option>
            </select></label>
          <label>Furnishing
            <select {...select("furnishing")}>
              <option value="">Any</option><option value="furnished">Furnished</option>
              <option value="semi-furnished">Semi-furnished</option><option value="unfurnished">Unfurnished</option>
            </select></label>
          <label>Bedrooms
            <select {...select("bedrooms")}><option value="">Any</option><option value="2">2 or more</option><option value="3">3 or more</option></select></label>
          <label>Maximum rent
            <select {...select("maxRent")}>
              <option value="">No limit</option><option value="2000000">Rp 2 million</option>
              <option value="5000000">Rp 5 million</option><option value="10000000">Rp 10 million</option>
            </select></label>
          <label>Sort by
            <select {...select("sort")}><option value="">Newest</option><option value="price_asc">Lowest rent</option><option value="price_desc">Highest rent</option></select></label>
          {FILTERS.some((f) => params.get(f)) && <button className="btn link" onClick={() => setParams({})}>Clear filters</button>}
        </div>

        <DataState loading={loading && !data} error={error} isEmpty={data?.total === 0} emptyText="No homes match these filters. Try a wider search.">
          <h2 className="count">{plural(data?.total ?? 0, "home")} available</h2>
          <div className="grid">{data?.properties.map((p) => <PropertyCard key={p._id} property={p} />)}</div>
          {data?.pages > 1 && (
            <div className="pager">
              <button className="btn" disabled={page <= 1} onClick={() => change("page", page - 1)}>Previous</button>
              <span>Page {page} of {data.pages}</span>
              <button className="btn" disabled={page >= data.pages} onClick={() => change("page", page + 1)}>Next</button>
            </div>
          )}
        </DataState>
      </section>
    </>
  );
}
