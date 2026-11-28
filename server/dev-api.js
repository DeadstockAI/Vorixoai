import billing from "../api/billing.js";
import businessScan from "../api/business-scan.js";
import conversation from "../api/conversation.js";
import recommendations from "../api/recommendations.js";
import shopifyImport from "../api/shopify-import.js";
import shopifyConnection from "../api/shopify-connection.js";
import stripeWebhook from "../api/stripe-webhook.js";
import storeBenchmark from "../api/store-benchmark.js";
import standaloneStore from "../api/standalone-store.js";
import workspaceTools from "../api/workspace-tools.js";

const routes = new Map([
  ["/api/billing", billing],
  ["/api/business-scan", businessScan],
  ["/api/conversation", conversation],
  ["/api/recommendations", recommendations],
  ["/api/shopify-import", shopifyImport],
  ["/api/shopify-connection", shopifyConnection],
  ["/api/stripe-webhook", stripeWebhook],
  ["/api/store-benchmark", storeBenchmark],
  ["/api/standalone-store", standaloneStore],
  ["/api/workspace-tools", workspaceTools],
]);

export function workspaceDevApi() {
  return {
    name: "vorixo-workspace-api",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = req.url?.split("?")[0];
        const handler = routes.get(path);
        if (!handler) return next();
        res.status = (status) => {
          res.statusCode = status;
          return res;
        };
        res.json = (data) => {
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(data));
        };
        if (path !== "/api/stripe-webhook" && req.method === "POST") {
          try {
            let size = 0;
            const chunks = [];
            for await (const chunk of req.iterator({ destroyOnReturn: false })) {
              size += chunk.length;
              if (size > 1024 * 1024) return res.status(413).json({ error: "Request is too large." });
              chunks.push(chunk);
            }
            req.body = size ? JSON.parse(Buffer.concat(chunks).toString("utf8")) : {};
          } catch {
            return res.status(400).json({ error: "Invalid JSON request." });
          }
        }
        await handler(req, res);
      });
    },
  };
}
