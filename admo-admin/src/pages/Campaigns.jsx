import { useEffect, useState } from "react";
import { supabase } from "../supabase";

export default function Campaigns() {

if (
  localStorage.getItem(
    "loggedin"
  ) !== "true"
) {

  window.location = "/";
  return null;

}

  const [campaigns, setCampaigns] = useState([]);

  const [editingId, setEditingId] = useState(null);
  const [countrySearch, setCountrySearch] = useState("");

  const COUNTRY_CODES = ["AD", "AE", "AF", "AG", "AI", "AL", "AM", "AO", "AQ", "AR", "AS", "AT", "AU", "AW", "AX", "AZ", "BA", "BB", "BD", "BE", "BF", "BG", "BH", "BI", "BJ", "BL", "BM", "BN", "BO", "BQ", "BR", "BS", "BT", "BV", "BW", "BY", "BZ", "CA", "CC", "CD", "CF", "CG", "CH", "CI", "CK", "CL", "CM", "CN", "CO", "CR", "CU", "CV", "CW", "CX", "CY", "CZ", "DE", "DJ", "DK", "DM", "DO", "DZ", "EC", "EE", "EG", "EH", "ER", "ES", "ET", "FI", "FJ", "FK", "FM", "FO", "FR", "GA", "GB", "GD", "GE", "GF", "GG", "GH", "GI", "GL", "GM", "GN", "GP", "GQ", "GR", "GS", "GT", "GU", "GW", "GY", "HK", "HM", "HN", "HR", "HT", "HU", "ID", "IE", "IL", "IM", "IN", "IO", "IQ", "IR", "IS", "IT", "JE", "JM", "JO", "JP", "KE", "KG", "KH", "KI", "KM", "KN", "KP", "KR", "KW", "KY", "KZ", "LA", "LB", "LC", "LI", "LK", "LR", "LS", "LT", "LU", "LV", "LY", "MA", "MC", "MD", "ME", "MF", "MG", "MH", "MK", "ML", "MM", "MN", "MO", "MP", "MQ", "MR", "MS", "MT", "MU", "MV", "MW", "MX", "MY", "MZ", "NA", "NC", "NE", "NF", "NG", "NI", "NL", "NO", "NP", "NR", "NU", "NZ", "OM", "PA", "PE", "PF", "PG", "PH", "PK", "PL", "PM", "PN", "PR", "PS", "PT", "PW", "PY", "QA", "RE", "RO", "RS", "RU", "RW", "SA", "SB", "SC", "SD", "SE", "SG", "SH", "SI", "SJ", "SK", "SL", "SM", "SN", "SO", "SR", "SS", "ST", "SV", "SX", "SY", "SZ", "TC", "TD", "TF", "TG", "TH", "TJ", "TK", "TL", "TM", "TN", "TO", "TR", "TT", "TV", "TW", "TZ", "UA", "UG", "UM", "US", "UY", "UZ", "VA", "VC", "VE", "VG", "VI", "VN", "VU", "WF", "WS", "YE", "YT", "ZA", "ZM", "ZW"];

  const countryNames = new Intl.DisplayNames(
    ["en"],
    { type: "region" }
  );

  const getCountryName = (code) =>
    countryNames.of(code) || code;

  const getCampaignGeoLocation = (targetCountries) => {
    if (!targetCountries || !String(targetCountries).trim()) {
      return "All locations";
    }

    return String(targetCountries)
      .split(",")
      .map(code => code.trim().toUpperCase())
      .filter(Boolean)
      .map(getCountryName)
      .join(", ");
  };


  const [form, setForm] = useState({
    name: "",
    domain: "",
    target_countries: [],
    store_collect_data: true,
    ad_url: "",
    priority: 100,
    status: true,
    start_date: "",
    end_date: "",

      engagement_profile: "balanced",
      engagement_threshold: 10,
      dwell_seconds: 15,
      reactive_max_checks: 0
    });

  const loadCampaigns = async () => {

    const { data, error } = await supabase
      .from("campaigns")
      .select("*")
      .order("priority", { ascending: false });

    if (error) {
      console.error(error);
      return;
    }

    setCampaigns(data || []);
  };

  useEffect(() => {
    loadCampaigns();
  }, []);

  const clearForm = () => {

    setEditingId(null);
    setCountrySearch("");

    setForm({
      name: "",
      domain: "",
      target_countries: [],
    store_collect_data: true,
      ad_url: "",
      priority: 100,
      status: true,
      start_date: "",
      end_date: "",

        engagement_profile: "balanced",
        engagement_threshold: 10,
        dwell_seconds: 15,
      reactive_max_checks: 0
      });
  };

const istInputToUtc = (value) => {

  if (!value) return null;

  const date =
    new Date(
      value + ":00+05:30"
    );

  return date.toISOString();
};

  const saveCampaign = async () => {

if (!editingId) {

  const domain =
    form.domain.trim().toLowerCase();

  const adUrl =
    form.ad_url.trim().toLowerCase();

  const duplicate =
    campaigns.find(
      x =>
        x.audience_rules?.domain
          ?.trim()
          .toLowerCase() === domain
        &&
        x.ad_url
          ?.trim()
          .toLowerCase() === adUrl
    );

  if (duplicate) {

    alert(
      "Same Domain + Ad URL already exists"
    );

    return;
  }
}

    const payload = {
      name: form.name,
      ad_url: form.ad_url,
      store_collect_data: form.store_collect_data,
      target_countries: form.target_countries.length
        ? form.target_countries.join(",")
        : null,
      priority: Number(form.priority),
      status: form.status,
      start_date:
  istInputToUtc(
    form.start_date
  ),

end_date:
  istInputToUtc(
    form.end_date
  ),
      audience_rules: {
          domain: form.domain,

          engagement_profile:
            form.engagement_profile,

          engagement: {
            threshold:
              Number(
                form.engagement_threshold
              ),

            dwell_seconds:
              Number(
                form.dwell_seconds
              )
          },

          reactive_max_checks:
            form.reactive_max_checks
              ? Number(
                  form.reactive_max_checks
                )
              : null
        }};

    let result;

    if (editingId) {

      result = await supabase
        .from("campaigns")
        .update(payload)
        .eq("id", editingId);

    } else {

      result = await supabase
        .from("campaigns")
        .insert([payload]);
    }

    if (result.error) {
      alert(result.error.message);
      return;
    }

    clearForm();
    loadCampaigns();
  };

const utcToISTInput = (utcDate) => {

  if (!utcDate) return "";

  const d = new Date(utcDate);

  const ist =
    new Date(
      d.getTime() +
      (5.5 * 60 * 60 * 1000)
    );

  return ist
    .toISOString()
    .slice(0,16);
};

  const editCampaign = (c) => {

    setEditingId(c.id);

    setForm({
      name: c.name || "",
      domain: c.audience_rules?.domain || "",
      target_countries: c.target_countries
        ? String(c.target_countries).split(",")
            .map(code => code.trim().toUpperCase())
            .filter(Boolean)
        : [],
      store_collect_data: c.store_collect_data !== false,
      ad_url: c.ad_url || "",
      priority: c.priority || 100,
      status: c.status,
start_date:
  utcToISTInput(
    c.start_date
  ),
  end_date:
    utcToISTInput(
      c.end_date
    ),

  engagement_profile:
    c.audience_rules
      ?.engagement_profile ||
    "balanced",

  engagement_threshold:
    c.audience_rules
      ?.engagement
      ?.threshold || 10,

  dwell_seconds:
    c.audience_rules
      ?.engagement
      ?.dwell_seconds || 15,

  reactive_max_checks:
    c.audience_rules
      ?.reactive_max_checks ||
    0,


      });

  };

const deleteCampaign =
async(id)=>{

if(
!window.confirm(
"Delete this campaign?"
)
){
return
}

await supabase
.from("campaigns")
.delete()
.eq("id",id)

loadCampaigns()

}

const toggleStatus = async (c) => {

  if (
    c.status &&
    !window.confirm(
      "Disable this campaign?"
    )
  ) {
    return;
  }

  await supabase
    .from("campaigns")
    .update({
      status: !c.status
    })
    .eq("id", c.id);

  loadCampaigns();
};

  return (
    <div style={{ padding: "20px" }}>

<h2>
Campaign Management
</h2>

<h3>
Total Campaigns:
{campaigns.length}
</h3>

<h3>
Current Highest Priority Campaign:
{
campaigns.length > 0
? campaigns[0].name
: "None"
}
</h3>

<button
  onClick={() => {
    localStorage.removeItem("loggedin");
    window.location="/";
  }}
  style={{
    background:"red",
    color:"white",
    border:"none",
    padding:"8px 15px",
    cursor:"pointer"
  }}
>
  Logout
</button>

      <div
        style={{
          border: "1px solid #ccc",
          padding: "15px",
          marginBottom: "20px"
        }}
      >

        <h3>
          {editingId
            ? "Edit Campaign"
            : "Create Campaign"}
        </h3>

        <input
          placeholder="Campaign Name"
          value={form.name}
          onChange={(e)=>
            setForm({
              ...form,
              name:e.target.value
            })
          }
        />

        <br/><br/>

        <input
          placeholder="Domain"
          value={form.domain}
          onChange={(e)=>
            setForm({
              ...form,
              domain:e.target.value
            })
          }
        />

        <br/><br/>

        <label>
          Target Countries (leave empty for all countries)
        </label>

        <br/>

        <input
          placeholder="Search countries..."
          value={countrySearch}
          onChange={(e) => setCountrySearch(e.target.value)}
        />

        <div
          style={{
            border: "1px solid #ccc",
            padding: "8px",
            marginTop: "6px",
            maxHeight: "180px",
            overflowY: "auto"
          }}
        >
          {COUNTRY_CODES
            .filter(code =>
              getCountryName(code).toLowerCase()
                .includes(countrySearch.toLowerCase()) ||
              code.toLowerCase().includes(countrySearch.toLowerCase())
            )
            .map(code => (
              <label
                key={code}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  width: "220px",
                  margin: "3px 0"
                }}
              >
                <input
                  type="checkbox"
                  checked={form.target_countries.includes(code)}
                  onChange={(e) => {
                    setForm({
                      ...form,
                      target_countries: e.target.checked
                        ? [...form.target_countries, code].sort()
                        : form.target_countries.filter(x => x !== code)
                    });
                  }}
                />
                <span style={{ marginLeft: "6px" }}>
                  {getCountryName(code)} ({code})
                </span>
              </label>
            ))}
        </div>

        <div style={{ marginTop: "6px" }}>
          Selected: {form.target_countries.length}
          <button
            type="button"
            onClick={() => setForm({
              ...form,
              target_countries: []
            })}
            style={{ marginLeft: "10px" }}
          >
            Clear Countries
          </button>
        </div>

        <br/>

        <label style={{display:"flex", alignItems:"center", gap:"8px", margin:"10px 0"}}>
          <input
            type="checkbox"
            checked={form.store_collect_data}
            onChange={(e) => setForm({...form, store_collect_data: e.target.checked})}
          />
          Store /collect data in Supabase
        </label>

        <small>
          When disabled, /collect still returns HTTP 200 but event data is not saved.
        </small>

        <br/><br/>

        <input
          placeholder="Ad URL"
          value={form.ad_url}
          onChange={(e)=>
            setForm({
              ...form,
              ad_url:e.target.value
            })
          }
        />

        <br/><br/>

        <input
          type="number"
          placeholder="Priority"
          value={form.priority}
          onChange={(e)=>
            setForm({
              ...form,
              priority:e.target.value
            })
          }
        />

        <br/><br/>

        <label>Status </label>

        <input
          type="checkbox"
          checked={form.status}
          onChange={(e)=>
            setForm({
              ...form,
              status:e.target.checked
            })
          }
        />

        <br/><br/>

        <label>Start Date (IST)</label>

        <br/>

        <input
          type="datetime-local"
          value={form.start_date}
          onChange={(e)=>
            setForm({
              ...form,
              start_date:e.target.value
            })
          }
        />

        <br/><br/>

        <label>End Date (IST)</label>

        <br/>

        <input
          type="datetime-local"
          value={form.end_date}
          onChange={(e)=>
            setForm({
              ...form,
              end_date:e.target.value
            })
          }
        />

        <br/><br/>

        <label>
          Engagement Profile
        </label>

        <br/>

        <select
          value={form.engagement_profile}
          onChange={(e)=>
            setForm({
              ...form,
              engagement_profile:e.target.value
            })
          }
        >
          <option value="light">
            Light
          </option>

          <option value="balanced">
            Balanced
          </option>

          <option value="aggressive">
            Aggressive
          </option>
        </select>

        <br/><br/>

        <label>
          Engagement Threshold
        </label>

        <br/>

        <input
          type="number"
          value={form.engagement_threshold}
          onChange={(e)=>
            setForm({
              ...form,
              engagement_threshold:e.target.value
            })
          }
        />

        <br/><br/>

        <label>
          Dwell Seconds
        </label>

        <br/>

        <input
          type="number"
          value={form.dwell_seconds}
          onChange={(e)=>
            setForm({
              ...form,
              dwell_seconds:e.target.value
            })
          }
        />

        <br/><br/>

        <label>
          Reactive Max Checks
        </label>

        <br/>

        <input
          type="number"
          value={form.reactive_max_checks || ""}
          placeholder="0 = unlimited"
          onChange={(e)=>
            setForm({
              ...form,
              reactive_max_checks:e.target.value
            })
          }
        />

        <br/><br/>

        <button onClick={saveCampaign}>
          {editingId
            ? "Update Campaign"
            : "Create Campaign"}
        </button>

        <button
          onClick={clearForm}
          style={{marginLeft:"10px"}}
        >
          Clear
        </button>

      </div>

      <table
        border="1"
        cellPadding="8"
      >

<thead>
<tr>
<th>ID</th>
<th>Name</th>
<th>Domain</th>
<th>Ad URL</th>
<th>Priority</th>
<th>Status</th>
<th>Geo Location</th>
<th>Start (IST)</th>
<th>End (IST)</th>
<th>Actions</th>
</tr>
</thead>

        <tbody>

          {campaigns.map((c) => (

            <tr key={c.id}>

              <td>{c.id}</td>

              <td>{c.name}</td>

              <td>
                {c.audience_rules?.domain}
              </td>

<td>{c.ad_url}</td>

<td>{c.priority}</td>

<td>
<span
style={{
color:
c.status
? "green"
: "red",
fontWeight:"bold"
}}
>
{
c.status
? "ACTIVE"
: "DISABLED"
}
</span>
</td>

<td>
{
getCampaignGeoLocation(c.target_countries)
}
</td>

<td>
{
new Date(
c.start_date
).toLocaleString(
"en-IN",
{
timeZone: "Asia/Kolkata"
}
)
}
</td>

<td>
{
new Date(
c.end_date
).toLocaleString(
"en-IN",
{
timeZone: "Asia/Kolkata"
}
)
}
</td>

              <td>

                <button
                  onClick={() =>
                    editCampaign(c)
                  }
                >
                  Edit
                </button>

                {" "}

                <button
                  onClick={() =>
                    toggleStatus(c)
                  }
                >
                  {c.status
                    ? "Disable"
                    : "Enable"}
                </button>

                {" "}

                <button
                  onClick={() =>
                    deleteCampaign(c.id)
                  }
                >
                  Delete
                </button>

              </td>

            </tr>

          ))}

        </tbody>

      </table>

    </div>
  );
}
