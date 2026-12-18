import test from "node:test";
import assert from "node:assert/strict";

import { selectCampaign } from "../src/campaign-targeting.mjs";

const domain = "admediaone.com";
const now = new Date("2026-12-18T12:00:00Z");

const campaigns = [
  {
    id: "admo-sa",
    priority: 100,
    audience_rules: { domain },
    target_countries: "SA"
  },
  {
    id: "admo-ae",
    priority: 90,
    audience_rules: { domain },
    target_countries: "AE"
  },
  {
    id: "admo-global",
    priority: 10,
    audience_rules: { domain },
    target_countries: null
  }
];

test("admediaone.com: Saudi visitor selects SA campaign", () => {
  const result = selectCampaign(campaigns, domain, "SA", now);
  assert.equal(result?.id, "admo-sa");
});

test("admediaone.com: UAE visitor selects AE campaign", () => {
  const result = selectCampaign(campaigns, domain, "AE", now);
  assert.equal(result?.id, "admo-ae");
});

test("admediaone.com: unknown country selects unrestricted campaign only", () => {
  const result = selectCampaign(campaigns, domain, null, now);
  assert.equal(result?.id, "admo-global");
});

test("admediaone.com: Kuwait visitor selects unrestricted campaign only", () => {
  const result = selectCampaign(campaigns, domain, "KW", now);
  assert.equal(result?.id, "admo-global");
});

test("admediaone.com: no unrestricted campaign means no fallback", () => {
  const restrictedOnly = campaigns.filter(
    campaign => campaign.target_countries
  );

  assert.equal(
    selectCampaign(restrictedOnly, domain, "KW", now),
    null
  );

  assert.equal(
    selectCampaign(restrictedOnly, domain, null, now),
    null
  );
});

test("admediaone.com: highest priority wins among eligible campaigns", () => {
  const eligible = [
    {
      id: "admo-sa-low",
      priority: 20,
      audience_rules: { domain },
      target_countries: "SA"
    },
    {
      id: "admo-sa-high",
      priority: 100,
      audience_rules: { domain },
      target_countries: "SA"
    }
  ];

  assert.equal(
    selectCampaign(eligible, domain, "SA", now)?.id,
    "admo-sa-high"
  );
});

test("admediaone.com: domain matching remains isolated", () => {
  assert.equal(
    selectCampaign(campaigns, "other-domain.com", "SA", now),
    null
  );
});

test("admediaone.com: www domain normalization is preserved", () => {
  assert.equal(
    selectCampaign(campaigns, "www.admediaone.com", "SA", now)?.id,
    "admo-sa"
  );
});
