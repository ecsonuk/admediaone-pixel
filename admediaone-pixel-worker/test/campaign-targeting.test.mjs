import test from "node:test";
import assert from "node:assert/strict";

import {
  normalizeCountry,
  buildCampaignCacheKey,
  selectCampaign,
  shouldStoreCollectData
} from "../src/campaign-targeting.mjs";

const now = new Date("2026-12-18T12:00:00Z");

const campaigns = [
  {
    id: "sa-campaign",
    priority: 10,
    audience_rules: { domain: "example.com" },
    target_countries: "SA,AE"
  },
  {
    id: "ae-campaign",
    priority: 20,
    audience_rules: { domain: "example.com" },
    target_countries: "AE,BH"
  },
  {
    id: "global-campaign",
    priority: 5,
    audience_rules: { domain: "example.com" },
    target_countries: null
  }
];

test("normalizes country codes", () => {
  assert.equal(normalizeCountry(" sa "), "SA");
  assert.equal(normalizeCountry(null), "");
});

test("creates separate cache keys for different countries", () => {
  assert.notEqual(
    buildCampaignCacheKey("example.com", "SA"),
    buildCampaignCacheKey("example.com", "AE")
  );

  assert.match(
    buildCampaignCacheKey("example.com", null),
    /UNKNOWN$/
  );
});

test("selects the highest-priority campaign matching visitor country", () => {
  assert.equal(
    selectCampaign(campaigns, "example.com", "AE", now).id,
    "ae-campaign"
  );

  assert.equal(
    selectCampaign(campaigns, "example.com", "SA", now).id,
    "sa-campaign"
  );
});

test("does not select another country's restricted campaign", () => {
  assert.equal(
    selectCampaign(campaigns, "example.com", "KW", now).id,
    "global-campaign"
  );
});

test("unknown country cannot match restricted campaigns", () => {
  assert.equal(
    selectCampaign(campaigns, "example.com", null, now).id,
    "global-campaign"
  );
});

test("returns null when no campaign matches domain and country", () => {
  assert.equal(
    selectCampaign(
      campaigns.filter(c => c.target_countries),
      "other.com",
      "SA",
      now
    ),
    null
  );

  assert.equal(
    selectCampaign(
      campaigns.filter(c => c.target_countries),
      "example.com",
      "KW",
      now
    ),
    null
  );
});

test("preserves date-window validation", () => {
  const dated = [{
    id: "dated",
    priority: 10,
    audience_rules: { domain: "example.com" },
    start_date: "2026-12-18T00:00:00Z",
    end_date: "2026-12-19T00:00:00Z"
  }];

  assert.equal(
    selectCampaign(dated, "example.com", "SA", now).id,
    "dated"
  );

  assert.equal(
    selectCampaign(
      dated,
      "example.com",
      "SA",
      new Date("2026-12-20T00:00:00Z")
    ),
    null
  );
});

test("stores collect data when campaign storage is enabled", () => {
  assert.equal(shouldStoreCollectData({ store_collect_data: true }), true);
});

test("skips collect data when campaign storage is explicitly disabled", () => {
  assert.equal(shouldStoreCollectData({ store_collect_data: false }), false);
});

test("preserves storage when campaign is missing or setting is absent", () => {
  assert.equal(shouldStoreCollectData(null), true);
  assert.equal(shouldStoreCollectData(undefined), true);
  assert.equal(shouldStoreCollectData({}), true);
  assert.equal(shouldStoreCollectData({ store_collect_data: null }), true);
});
