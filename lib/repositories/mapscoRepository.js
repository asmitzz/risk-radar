class MapscoRepository {
  /**
   * Fetch geocoding data from MapsCo API
   * @param {string} query - Search query
   * @param {string} apiKey - MapsCo API key
   * @returns {Promise<Array>} - Array of search results
   */
  async fetchMapsCo(query, apiKey) {
    const url = new URL("https://geocode.maps.co/search");
    url.searchParams.set("q", query);
    url.searchParams.set("countrycodes", "us");
    url.searchParams.set("limit", "5");
    url.searchParams.set("api_key", apiKey);

    const res = await fetch(url, { cache: "no-store" });

    if (!res.ok) {
      const detail = await res.text();
      throw new Error(`MapsCo ${res.status}: ${detail?.slice(0, 300) || "no detail"}`);
    }

    const data = await res.json();
    return this.transformMapscoResults(data);
  }

  /**
   * Transform MapsCo API results to standardized format
   * @param {Array} data - Raw MapsCo API response
   * @returns {Array} - Transformed search results
   */
  transformMapscoResults(data) {
    return data.map((item) => ({
      id: item.place_id?.toString() || `${item.lat ?? "0"}-${item.lon ?? "0"}`,
      displayName: item.display_name ?? "",
      lat: item.lat ?? "",
      lon: item.lon ?? "",
      source: "mapsco",
    }));
  }
}

module.exports = new MapscoRepository();