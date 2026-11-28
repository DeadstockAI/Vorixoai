# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Vorixo workspace services

The local Vite server runs the same API handlers as the Vercel deployment. Put server credentials in the server environment or the ignored `.env.local` file. Use server-only names below, without a `VITE_` prefix. The existing browser Firebase settings must point to the same Firebase project.

- **Firebase and AI** — Set `FIREBASE_SERVICE_ACCOUNT_JSON` to a Firebase service-account JSON credential or use Application Default Credentials. Set `OPENAI_API_KEY` and optionally `VORIXO_OPENAI_MODEL`. In Firestore rules, allow each user access to their own inventory only and ensure **no client rule** grants access to `/vorixoPrivate/{document=**}`. Broad matching allow rules can override a deny. The Admin SDK owns subscription and conversation data. The Recommendations page saves up to 30 exchanges per workspace and uses the latest eight as context.
- **One Shopify development store** — Install the app on a development store in the same Shopify organization. Give it read-only `read_products` and `read_inventory` scopes. Set `SHOPIFY_SHOP` to the store's `.myshopify.com` hostname, `SHOPIFY_CLIENT_ID`, `SHOPIFY_CLIENT_SECRET`, `SHOPIFY_API_VERSION` to a supported Admin API version, and `SHOPIFY_WORKSPACE_UID` to the Firebase UID allowed to import. Optionally grant `read_orders` and set `SHOPIFY_IMPORT_SALES=true` to include units from paid, non-canceled orders created in the past 30 days. No order records or customer details are stored. Opening Inventory automatically starts or refreshes the sync when due. On production Vercel deployments, set a random server-side `CRON_SECRET` so the scheduled job can refresh the store daily at approximately 08:00 UTC, even when nobody opens Vorixo. Vite does not run the production schedule. This setup supports a USD store with up to 240 variants. Sync updates only the Shopify portion of the catalog and keeps the previous successful catalog if Shopify is unavailable.
- **Stripe sandbox** — Set `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_PRO`, `STRIPE_PRICE_PRO_PLUS`, `STRIPE_PRICE_BUSINESS`, and `VORIXO_APP_URL`. Create monthly USD prices matching the displayed plans and allow those prices in the Stripe customer portal's subscription-update configuration. Direct the webhook to `/api/stripe-webhook` for `customer.subscription.created`, `customer.subscription.updated`, and `customer.subscription.deleted`. In local development use Stripe's webhook forwarding to the local server. Test the first subscription, upgrades, cancellation, webhook retries, and continued access to the account's inventory and conversation before enabling live payments.

### Business automatic scans

The configured Shopify workspace runs twice a day, at 07:00 and 19:00 UTC, when its verified subscription is Business. These runs are separate from the 60 monthly manual scans. The Vercel deployment needs a plan that supports more than one scheduled run per day and a configured `CRON_SECRET`. Set up Shopify sales imports for price proposals, which use available costs and sales and appear on the signed-in dashboard. Approved proposals are recorded for manual application in Shopify. Automatic runs do not write product prices.

### Store setup and workspace access

Trial signup and successful paid signup open the protected `/connect-store` page. Deploy `firestore.rules` to the intended Firebase project after reviewing any existing production rules. The checked-in rules allow only the signed-in UID to read its profile and inventory, prevent client edits to connector-owned inventory, and leave private backend collections inaccessible to client SDKs. The Firebase Admin SDK handles connector writes. Before onboarding a tester, verify with two test accounts that a workspace cannot read or write the other's inventory or private records.

Standalone stores can use CSV or send inventory from their own backend. Create a sync key in Connect store, keep it in the store server's secrets, and POST a full catalog to `/api/standalone-store` with the key as a Bearer token. The setup page shows the JSON body. Send up to 240 products in USD, use stable IDs, and increment the revision for each new snapshot. Repeating the same revision and data is safe. Replacing or revoking a key immediately blocks the old key. A sync key can submit inventory for its workspace and cannot read it. Shopify also supports merchant authorization after the OAuth setup below.

The dashboard sales chart counts units sold by UTC date. Shopify sales imports initially cover up to 30 dates and retain previously synced dates as history builds. Standalone senders may include a complete `dailySales` snapshot of up to 10,000 entries, each with a `date` (YYYY-MM-DD) and a nonnegative integer `unitsSold`. Include zero explicitly for dates with no sales. The chart leaves unreported dates blank. Deploy the Firestore rules before enabling live chart reads.

The first successful Shopify or standalone catalog connection starts an automatic AI scan once per workspace. It uses the active plan's products-per-scan limit and does not use a manual scan. An unavailable model or a failed analysis leaves the inventory import intact. A later catalog sync or workspace visit can retry. Inventory is streamed to signed-in workspace views, and recommendations refresh while those views are visible.

### Billing approval email

Paid signup and upgrades require a one-time code sent to the current workspace account email. Configure `RESEND_API_KEY`, `VORIXO_BILLING_FROM` (a sender on a verified domain), and `VORIXO_BILLING_CODE_SECRET` (a random server secret of at least 32 characters), in addition to the Stripe settings. The code expires after ten minutes, is specific to the account and plan, and is consumed before opening Checkout. Test with a mailbox you control and Stripe test mode before enabling live subscriptions.

### Security and prelaunch verification

- Firebase project: `vorixo-ai`. Enable Email/Password Authentication, review the verification and reset templates, and add the hosted domain to Authentication's authorized domains. The app now requires verified email for workspace data and server operations. Store key changes, Shopify connection changes, and deletion requests require a recent sign-in. Account deletion requests are queued under `vorixoPrivate/{uid}/privacy/deletionRequest` for an operator to review. They do not directly delete data or cancel billing.
- Deploy the checked-in Firestore rules to the intended Firebase project only after testing them in the emulator. Run `npx firebase-tools emulators:exec --only firestore --project demo-vorixo-security "node --test tests/firestore-ownership.mjs"` with the Java version required by the Firebase emulator. The tests seed two unrelated accounts and check both directions of workspace isolation, unverified access, and server-owned records.
- Merchant Shopify authorization uses the configured app’s read-only scopes. In Shopify's app settings, allow the redirect URL `https://YOUR_DOMAIN/api/shopify-connection` and set `VORIXO_APP_URL` to the deployed origin. Configure `VORIXO_SHOPIFY_TOKEN_KEY` as a securely generated 32-byte key encoded in base64, separate from the billing-code secret. Store credentials are encrypted at rest. Disconnecting removes those credentials from Vorixo and stops its syncs. To revoke permission at Shopify too, uninstall the app in Shopify. The OAuth flow still needs an approved app configuration and an end-to-end development-store test.
- In the provider dashboards, enable MFA on the administrator accounts, keep all server credentials out of Git, and use test-only Stripe and Shopify credentials for staging. Configure Firestore backups and verify a restore into a separate environment. Verify the Stripe webhook in test mode before enabling payments. Only a signed provider event should grant a paid plan.

### Private beta launch order

1. Enable MFA for the provider administrator accounts. Use a separate Firebase project and test Stripe credentials for staging. Check which secrets are configured in the hosting dashboard without copying their values into Git or support messages.
2. Push the reviewed branch and import it into Vercel with restricted staging access. Verify the hosting plan supports the configured Business schedule. Add the staging origin to Firebase Authentication and register the OAuth callback with Shopify. Deploy the reviewed Firestore rules to staging.
3. Create two verified staging users. With each user, verify reads and writes to their own inventory, scan history, and assistant conversation. Confirm the other workspace's inventory and private data are inaccessible. The emulator suite checks the Firestore side before deploying.
4. With a Shopify development store or a standalone test sender, connect, import sample inventory, wait for the first scan, then disconnect. Verify inventory remains visible after a failed sync and that revoked credentials cannot submit new data. Use sales data that contains no real customer information.
5. Run checkout, upgrade, and cancellation in Stripe's test mode. Verify the webhook changes the right workspace's plan and that inventory, scan history, and conversations remain available. Run the local signature and lifecycle check with `node --experimental-test-module-mocks --test tests/stripe-webhook.mjs`.
6. Configure Firestore backups and test restoring one into a separate test database. In hosting logs, monitor `workspace_api_failure` by route and status, and set spend alerts in the provider billing dashboards. Watch for sync and AI scan failures on staging before inviting testers.
7. Set `VITE_SUPPORT_EMAIL` to a public inbox you monitor. The Contact page opens a draft in the customer's email app. Track deletion requests from workspace Settings, verify the requester, disconnect integrations, review billing and retention separately, and confirm when the request has been handled.
