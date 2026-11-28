import { useEffect, useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { demandForecast, hasDemandForecast } from "../data/growthTools";
import { workspaceRequest } from "../services/workspace";
import "./GrowthTools.css";

const campaignGoals = {
  welcome: {
    label: "Introduce the store",
    subject: (store) => `Welcome to ${store}`,
    message: (store) => `New to ${store}? Take a look around, explore our collections, and see what we have to offer.`,
    tip: "Link to your homepage or a page that introduces your store.",
  },
  revisit: {
    label: "Bring customers back",
    subject: (store) => `Take another look at ${store}`,
    message: (store) => `It’s been a while! Come back to ${store} and browse our collections whenever you’re ready.`,
    tip: "Point returning customers to what’s changed, such as a new collection or an updated selection.",
  },
  seasonal: {
    label: "Plan a seasonal campaign",
    subject: (store) => `See what’s in season at ${store}`,
    message: (store) => `Get ready for the season with ${store}. Explore our collections and find something for what’s ahead.`,
    tip: "Add the season or event name and include dates for any offers you choose to run.",
  },
};

const channels = {
  all: "All channels",
  search: "Google Search",
  email: "Email",
  social: "Social",
};

function SearchAdDraft({ draft }) {
  return (
    <section className="marketing-assets" aria-label="Google Search assets">
      <h4>Google Search</h4>
      <div className="growth-ad-assets">
        {draft.headlines.map((text, index) => (
          <label key={index}>Headline {index + 1} · 30 characters max
            <input name={`Search headline ${index + 1}`} defaultValue={text} maxLength={30} />
          </label>
        ))}
        {draft.descriptions.map((text, index) => (
          <label key={index}>Description {index + 1} · 90 characters max
            <textarea name={`Search description ${index + 1}`} defaultValue={text} maxLength={90} rows={2} />
          </label>
        ))}
        <label>Landing page
          <input name="Landing page" type="url" defaultValue={draft.landingPage} placeholder="https://your-store.example" />
        </label>
        <label>Keyword ideas
          <textarea name="Search keywords" defaultValue={draft.keywords.join("\n")} rows={3}
            placeholder="Add search phrases related to your store category" />
        </label>
      </div>
    </section>
  );
}

function MarketingPlanner({ demo }) {
  const [draft, setDraft] = useState(null);
  const [channel, setChannel] = useState("all");
  const [copyStatus, setCopyStatus] = useState("");

  function generate(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const brand = fields.get("store").trim();
    const store = brand || "our store";
    const goalId = fields.get("goal");
    const goal = campaignGoals[goalId];
    const category = fields.get("category")?.trim();
    const landingPage = fields.get("landingPage").trim();
    const link = landingPage || "[store link]";
    const message = goal.message(store);
    const search = channel === "all" || channel === "search";
    setDraft((previous) => ({
      revision: (previous?.revision ?? 0) + 1,
      goal: goal.label,
      tip: goal.tip,
      search: search ? {
        headlines: [
          brand && brand.length <= 30 ? brand : "Explore Our Online Store",
          goalId === "seasonal" ? "Browse Seasonal Collections" : "Browse Our Collections",
          "Shop Online Today",
        ],
        descriptions: [
          "Browse our online store, explore our collections, and find something for you.",
          "Visit our store to see what’s available and find your next favorite.",
        ],
        landingPage,
        keywords: category ? [`shop ${category} online`, `buy ${category} online`, `${category} store`] : [],
      } : null,
      email: channel === "all" || channel === "email"
        ? `Subject: ${goal.subject(store)}\n\n${message}\n\nVisit our store: ${link}` : null,
      social: channel === "all" || channel === "social"
        ? `${message}\n\nExplore the store: ${link}` : null,
    }));
    setCopyStatus("");
  }

  async function copy(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const content = [...fields].filter(([, value]) => value.trim())
      .map(([label, value]) => `${label}\n${value}`).join("\n\n");
    try {
      await navigator.clipboard.writeText(`${draft.goal}\n\n${content}`);
      setCopyStatus("Campaign copied.");
    } catch {
      setCopyStatus("Copy is unavailable here. You can select and copy each field.");
    }
  }

  return (
    <section className="growth-panel marketing-studio" aria-label="Marketing planner">
      <header className="marketing-hero">
        <h2>Build a storewide campaign</h2>
        <p>Prepare Google Search ads, an email, and a social post together. Review and edit everything before publishing.</p>
      </header>
      <form className="marketing-brief" onSubmit={generate}>
        <fieldset className="marketing-channels">
          <legend>Channels</legend>
          {Object.entries(channels).map(([id, label]) => (
            <label key={id}><input type="radio" name="channel" value={id} checked={channel === id}
              onChange={() => setChannel(id)} /><span>{label}</span></label>
          ))}
        </fieldset>
        <div className="growth-fields marketing-fields">
          <label>Campaign goal
            <select name="goal">
              {Object.entries(campaignGoals).map(([id, goal]) => <option key={id} value={id}>{goal.label}</option>)}
            </select>
          </label>
          <label>Store name
            <input name="store" maxLength={100} defaultValue={demo ? "Oak Lane Studio" : ""} placeholder="Optional" />
          </label>
          <label>Store category
            <input name="category" maxLength={80} disabled={channel !== "all" && channel !== "search"}
              defaultValue={demo ? "home decor" : ""} placeholder="For Search keyword ideas" />
          </label>
          <label>Store link
            <input name="landingPage" type="url" placeholder="https://your-store.example" />
          </label>
        </div>
        <button className="growth-draft-button marketing-generate" type="submit">Prepare campaign <span aria-hidden="true">→</span></button>
      </form>

      {draft && (
        <form key={draft.revision} className="marketing-output" onSubmit={copy} noValidate>
          <header>
            <div><h3>Campaign draft</h3><p>{draft.goal}</p></div>
            <button className="growth-draft-button" type="submit">Copy campaign</button>
          </header>
          {draft.search && <SearchAdDraft draft={draft.search} />}
          {draft.email && <label className="growth-draft marketing-assets">Email copy
            <textarea name="Email copy" defaultValue={draft.email} rows={5} />
          </label>}
          {draft.social && <label className="growth-draft marketing-assets">Social post
            <textarea name="Social post" defaultValue={draft.social} rows={4} />
          </label>}
          <p className="growth-forecast-note">{draft.tip}</p>
          <p role="status">{copyStatus}</p>
        </form>
      )}
    </section>
  );
}

function ForecastPanel({ forecast, demo }) {
  const chartData = forecast.horizons && [{ days: 0, units: 0 }, ...forecast.horizons];
  return (
    <section className="growth-panel" aria-label="Demand forecast">
      <h2>{demo ? "Sample demand forecast" : "Demand forecast"}</h2>
      {!chartData ? <p>Report sales for at least 7 of the last 30 days to see a forecast. Days with zero sales count when reported.</p> : (
        <>
          <p>Projected total units sold from today. The chart extends your recent sales pace through the next 180 days.</p>
          <div className="growth-forecast-chart" role="group" aria-label="Cumulative projected units sold over the next 180 days. Exact totals are listed below.">
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={chartData} margin={{ top: 16, right: 24, left: 0, bottom: 8 }}>
                <CartesianGrid stroke="#e9dfff" vertical={false} />
                <XAxis dataKey="days" type="number" domain={[0, 180]} ticks={[0, 30, 60, 90, 120, 150, 180]}
                  tickFormatter={(day) => day ? `${day}d` : "Today"} tick={{ fill: "#625574", fontSize: 12 }} />
                <YAxis width={57} tickFormatter={(units) => units.toLocaleString()} tick={{ fill: "#625574", fontSize: 12 }} />
                <Tooltip labelFormatter={(day) => day ? `Next ${day} days` : "Today"}
                  formatter={(units) => [units.toLocaleString(), "Projected units"]} />
                <Line type="linear" dataKey="units" stroke="#7648b9" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <dl className="growth-estimates">
            {forecast.horizons.map(({ days, units }) => (
              <div key={days}><dt>Next {days} days</dt><dd>{units.toLocaleString()} units</dd></div>
            ))}
            <div><dt>Recent daily sales</dt><dd>{forecast.dailyRate.toLocaleString(undefined, { maximumFractionDigits: 1 })} units</dd></div>
            <div><dt>Days reported</dt><dd>{forecast.reportedDays} of 30</dd></div>
          </dl>
          <p className="growth-forecast-note">Use the 7- and 30-day estimates to plan upcoming stock, and review the longer estimates before making seasonal purchases or running promotions.</p>
        </>
      )}
    </section>
  );
}

export default function GrowthTools({ uid, tool, demoPlan, salesDays }) {
  const [result, setResult] = useState(null);
  useEffect(() => {
    if (!uid) return;
    let active = true;
    workspaceRequest("workspace-tools", { action: "growth-tools", tool })
      .then((data) => { if (active) setResult({ uid, tool, data }); })
      .catch((error) => { if (active) setResult({ uid, tool, error }); });
    return () => { active = false; };
  }, [uid, tool]);

  const demo = demoPlan !== undefined;
  const current = result?.uid === uid && result?.tool === tool ? result : null;
  const marketing = tool === "marketing";
  const allowed = marketing ? demoPlan === "business" : hasDemandForecast(demoPlan);
  if (!(demo ? allowed : current?.data?.enabled)) {
    if (!demo && !current) return <p role="status">Loading workspace tool…</p>;
    const failed = current?.error && current.error.status !== 403;
    return <p role="status">{failed ? "This workspace tool could not load." : marketing
      ? "Marketing is available on Business." : "Demand Forecast is available on Pro Plus and Business."}</p>;
  }

  return (
    <div className="growth-tools">
      {marketing ? <MarketingPlanner demo={demo} /> : <ForecastPanel forecast={demo ? demandForecast(salesDays) : current.data.forecast} demo={demo} />}
    </div>
  );
}
