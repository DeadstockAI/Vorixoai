import {
  useState,
} from "react";

import AppSidebar from "../components/AppSidebar";
import WorkspacePrivacyControls from "./WorkspacePrivacyControls";
import "./Settings.css";

function Settings() {
  const [companyName, setCompanyName] =
    useState("");

  const [currency, setCurrency] =
    useState("USD");

  const [weeklyReports, setWeeklyReports] =
    useState(true);

  const [riskAlerts, setRiskAlerts] =
    useState(true);

  const [saved, setSaved] =
    useState(false);

  function handleSave(event) {
    event.preventDefault();

    setSaved(true);

    window.setTimeout(() => {
      setSaved(false);
    }, 2500);
  }

  return (
    <div className="settings-shell">

      <AppSidebar />

      <main className="settings-main">

        <header className="settings-header">
          <div>
            <span>
              WORKSPACE SETTINGS
            </span>

            <h1>Settings</h1>

            <p>
              Manage how your Vorixo
              workspace behaves.
            </p>
          </div>

          <div className="settings-plan">
            <span>CURRENT PLAN</span>
            <strong>Vorixo Workspace</strong>
          </div>
        </header>

        <form
          className="settings-content"
          onSubmit={handleSave}
        >

          <section className="settings-card">

            <div className="settings-card-heading">
              <span>01</span>

              <div>
                <h2>
                  Workspace details
                </h2>

                <p>
                  Basic information used
                  throughout your workspace.
                </p>
              </div>
            </div>

            <div className="settings-fields">

              <div className="settings-field">
                <label htmlFor="company">
                  Company name
                </label>

                <input
                  id="company"
                  type="text"
                  value={companyName}
                  placeholder="Your company"
                  onChange={(event) =>
                    setCompanyName(
                      event.target.value
                    )
                  }
                />
              </div>

              <div className="settings-field">
                <label htmlFor="currency">
                  Currency
                </label>

                <select
                  id="currency"
                  value={currency}
                  onChange={(event) =>
                    setCurrency(
                      event.target.value
                    )
                  }
                >
                  <option value="USD">
                    USD — US Dollar
                  </option>

                  <option value="CAD">
                    CAD — Canadian Dollar
                  </option>

                  <option value="GBP">
                    GBP — British Pound
                  </option>

                  <option value="EUR">
                    EUR — Euro
                  </option>
                </select>
              </div>

            </div>

          </section>

          <section className="settings-card">

            <div className="settings-card-heading">
              <span>02</span>

              <div>
                <h2>
                  Notifications
                </h2>

                <p>
                  Choose the inventory
                  updates you want to
                  receive.
                </p>
              </div>
            </div>

            <div className="settings-toggle-list">

              <label className="settings-toggle-row">
                <div>
                  <strong>
                    Weekly inventory report
                  </strong>

                  <span>
                    Receive a weekly
                    overview of inventory
                    performance.
                  </span>
                </div>

                <input
                  type="checkbox"
                  checked={weeklyReports}
                  onChange={(event) =>
                    setWeeklyReports(
                      event.target.checked
                    )
                  }
                />
              </label>

              <label className="settings-toggle-row">
                <div>
                  <strong>
                    At-risk inventory alerts
                  </strong>

                  <span>
                    Alert me when inventory
                    is classified as
                    at risk.
                  </span>
                </div>

                <input
                  type="checkbox"
                  checked={riskAlerts}
                  onChange={(event) =>
                    setRiskAlerts(
                      event.target.checked
                    )
                  }
                />
              </label>

            </div>

          </section>

          <section className="settings-card">

            <div className="settings-card-heading">
              <span>03</span>

              <div>
                <h2>
                  Account & billing
                </h2>

                <p>
                  Subscription controls
                  will appear here when
                  payments are connected.
                </p>
              </div>
            </div>

            <div className="settings-billing">

              <div>
                <span>
                  SUBSCRIPTION
                </span>

                <strong>
                  Billing setup pending
                </strong>

                <p>
                  Stripe will manage plan
                  upgrades, billing, and
                  subscription status once
                  connected.
                </p>
              </div>

              <button
                type="button"
                disabled
              >
                Manage billing
              </button>

            </div>

          </section>

          <div className="settings-save-row">

            <div>
              {saved && (
                <span className="settings-saved">
                  ✓ Settings saved on this
                  page
                </span>
              )}
            </div>

            <button
              type="submit"
              className="settings-save"
            >
              Save changes
            </button>

          </div>

        </form>

        <WorkspacePrivacyControls />

      </main>

    </div>
  );
}

export default Settings;
