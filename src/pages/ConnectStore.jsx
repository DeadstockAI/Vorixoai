import Navbar from "../components/Navbar";

const stores = [
  { name: "Shopify", icon: "🛍️", status: "Coming Soon" },
  { name: "WooCommerce", icon: "🟢", status: "Coming Soon" },
  { name: "Amazon", icon: "📦", status: "Coming Soon" },
  { name: "Etsy", icon: "🟣", status: "Coming Soon" },
  { name: "Square", icon: "🟦", status: "Coming Soon" },
  { name: "BigCommerce", icon: "🔵", status: "Coming Soon" },
  { name: "Wix", icon: "⚫", status: "Coming Soon" },
  { name: "CSV Upload", icon: "📄", status: "Available" },
];

function ConnectStore() {
  return (
    <>
      <Navbar />

      <div
        style={{
          background: "#f7f5ff",
          minHeight: "100vh",
          padding: "50px",
        }}
      >
        <div
          style={{
            maxWidth: "1200px",
            margin: "0 auto",
          }}
        >
          <h1
            style={{
              fontSize: "42px",
              fontWeight: "800",
              marginBottom: "10px",
            }}
          >
            Connect Your Store
          </h1>

          <p
            style={{
              color: "#6b7280",
              marginBottom: "40px",
            }}
          >
            Connect your ecommerce platform so Dead Stock AI can analyze inventory automatically.
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))",
              gap: "25px",
            }}
          >
            {stores.map((store) => (
              <div
                key={store.name}
                style={{
                  background: "white",
                  borderRadius: "20px",
                  padding: "30px",
                  boxShadow: "0 10px 35px rgba(0,0,0,.08)",
                }}
              >
                <h2>
                  {store.icon} {store.name}
                </h2>

                <p>{store.status}</p>

                <button
                  style={{
                    marginTop: "20px",
                    width: "100%",
                    padding: "12px",
                    borderRadius: "10px",
                    border: "none",
                    background: "#7c3aed",
                    color: "white",
                    fontWeight: "700",
                    cursor: "pointer",
                  }}
                >
                  Connect
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

export default ConnectStore;