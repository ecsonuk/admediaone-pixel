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

  const [form, setForm] = useState({
    name: "",
    domain: "",
    ad_url: "",
    priority: 100,
    status: true,
    start_date: "",
    end_date: "",

      engagement_profile: "balanced",
      engagement_threshold: 10,
      dwell_seconds: 15,
      reactive_max_checks: 0,
      daily_delivery_cap: 0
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

    setForm({
      name: "",
      domain: "",
      ad_url: "",
      priority: 100,
      status: true,
      start_date: "",
      end_date: "",

        engagement_profile: "balanced",
        engagement_threshold: 10,
        dwell_seconds: 15,
      reactive_max_checks: 0,
      daily_delivery_cap: 0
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
              : null,

          daily_delivery_cap:
            Math.max(
              0,
              Math.floor(
                Number(form.daily_delivery_cap) || 0
              )
            )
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

  daily_delivery_cap:
    c.audience_rules
      ?.daily_delivery_cap || 0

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

        <label>
          Daily Delivery Cap (0 = Unlimited)
        </label>

        <br/>

        <input
          type="number"
          min="0"
          step="1"
          value={form.daily_delivery_cap}
          placeholder="0 = unlimited"
          onChange={(e) =>
            setForm({
              ...form,
              daily_delivery_cap: e.target.value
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
<th>Impressions</th>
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
c.impressions || 0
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
