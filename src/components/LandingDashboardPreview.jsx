import { Link } from "react-router-dom";
import "./LandingDashboardPreview.css";

function LandingDashboardPreview() {
  return (
    <div className="landing-dashboard-preview">

      <div className="preview-header">

        <h2>Dashboard</h2>

        <button className="range-button">
          Last 30 Days ▾
        </button>

      </div>

      <div className="preview-stats">

        <div className="preview-stat">
          <p>Potential Profit Recovered</p>
          <h3>$18,420</h3>
          <span className="green">↑ 24%</span>
        </div>

        <div className="preview-stat">
          <p>Dead Stock Items</p>
          <h3>128</h3>
          <span className="green">↑ 15%</span>
        </div>

        <div className="preview-stat">
          <p>Total Inventory</p>
          <h3>2,350</h3>
          <span className="red">↓ 8%</span>
        </div>

      </div>

      <div className="products-card">

        <h3>Top Dead Stock Products</h3>

        <table>

          <thead>

            <tr>

              <th>Product</th>

              <th>Days</th>

              <th>Recommendation</th>

              <th>Recovery</th>

            </tr>

          </thead>

          <tbody>

            <tr>

              <td>

                <div className="product">
                  👕 Classic Black Hoodie
                </div>

              </td>

              <td className="red">142</td>

              <td>

                <span className="tag">
                  20% Discount
                </span>

              </td>

              <td>$1,240</td>

            </tr>

            <tr>

              <td>

                <div className="product">
                  👟 White Sneakers
                </div>

              </td>

              <td className="red">118</td>

              <td>

                <span className="tag">
                  15% Discount
                </span>

              </td>

              <td>$860</td>

            </tr>

            <tr>

              <td>

                <div className="product">
                  🍼 Steel Water Bottle
                </div>

              </td>

              <td className="red">96</td>

              <td>

                <span className="tag">
                  Bundle Offer
                </span>

              </td>

              <td>$640</td>

            </tr>

          </tbody>

        </table>

      </div>

      <Link to="/demo" className="report-link">View Full Report →</Link>

    </div>
  );
}

export default LandingDashboardPreview;
