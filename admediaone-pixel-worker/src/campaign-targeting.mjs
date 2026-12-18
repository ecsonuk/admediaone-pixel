export function normalizeCountry(country) {
  return (country || "").trim().toUpperCase();
}

export function buildCampaignCacheKey(hostname, visitorCountry) {
  const country = normalizeCountry(visitorCountry);

  return `https://campaign-cache/${hostname}/${country || "UNKNOWN"}`;
}

export function selectCampaign(campaigns, hostname, visitorCountry, now = new Date()) {
  const normalizedCountry = normalizeCountry(visitorCountry);

  const requestDomain = hostname
    .trim()
    .toLowerCase()
    .replace(/^www\./, "");

  const matchedCampaigns = campaigns.filter(c => {
    if (!c.audience_rules) {
      return false;
    }

    const campaignDomain = (c.audience_rules?.domain || "")
      .trim()
      .toLowerCase()
      .replace(/^www\./, "");

    if (campaignDomain !== requestDomain) {
      return false;
    }

    const allowedCountries =
      typeof c.target_countries === "string"
        ? c.target_countries
            .split(",")
            .map(code => code.trim().toUpperCase())
            .filter(Boolean)
        : [];

    if (
      allowedCountries.length > 0 &&
      (
        !normalizedCountry ||
        !allowedCountries.includes(normalizedCountry)
      )
    ) {
      return false;
    }

    if (!c.start_date && !c.end_date) {
      return true;
    }

    if (!c.start_date || !c.end_date) {
      return false;
    }

    const start = new Date(c.start_date);
    const end = new Date(c.end_date);

    if (
      isNaN(start.getTime()) ||
      isNaN(end.getTime())
    ) {
      return false;
    }

    return now >= start && now <= end;
  });

  matchedCampaigns.sort(
    (a, b) =>
      (b.priority || 0) -
      (a.priority || 0)
  );

  return matchedCampaigns[0] || null;
}

// Store /collect events unless the selected campaign explicitly disables it.
// A missing campaign or missing field preserves the existing storage behaviour.
export function shouldStoreCollectData(campaign) {
  return campaign?.store_collect_data !== false;
}
