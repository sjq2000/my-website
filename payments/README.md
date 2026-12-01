# Height report payment verification

The height page keeps using the three existing Stripe Payment Links. GitHub Pages hosts the calculator and a separate Worker verifies the Checkout Session. The Worker receives the Checkout Session ID and an opaque browser-generated order reference. Measurements stay in the browser tab.

1. Deploy the Worker from this directory with `npx wrangler deploy`. Add a Stripe restricted key with Checkout Sessions read access via `npx wrangler secret put STRIPE_RESTRICTED_KEY`.
2. For sandbox checks, use a separate Worker with `STRIPE_MODE=test`, a test key and the three sandbox Payment Link IDs in `TEST_LINK_HP`, `TEST_LINK_GA` and `TEST_LINK_BOTH`. The expected amounts are 480, 480 and 800 USD cents. Use a preview copy of the height page with the sandbox checkout URLs and set the sandbox Worker’s `SITE_ORIGIN` to that preview’s origin.
3. In the three production Stripe Payment Links, set the after-payment redirect to `https://sjqlab.top/pages/height-prediction.html?session_id={CHECKOUT_SESSION_ID}`. Update `#heightCheckoutNotice` on the height page to include the deployed HTTPS verifier URL in `data-verify-url`.
4. Verify purchase and return in the sandbox for the three products before switching production. Coordinate the page and Payment Link changes so that outstanding checkout sessions can finish on the existing flow. For any payment that cannot be associated with its browser tab, use the Stripe Dashboard and the customer's receipt to verify the order.

## Genetic report payments

The genetic lab offers a one-time unlock for the current sample. It sends Stripe an opaque order reference. G25 coordinates and the order reference salt stay in the browser. With an empty `gene-payment-api` meta tag, the lab uses its two Stripe Payment Links and restores access from the Checkout return in the purchasing browser. This mode does not independently verify payment status.

To switch to server verification, configure the Worker and set the `gene-payment-api` meta tag. The lab then verifies new and previously saved receipts through the Worker before granting access.

- Deploy `verify-gene-order.mjs` with `npx wrangler deploy --config payments/wrangler.gene.jsonc` from the repository root. Configure the Worker secret `STRIPE_RESTRICTED_KEY` with read access to Checkout Sessions, Payment Intents and Charges. Configure `GENE_ZH_CHECKOUT_URL` and `GENE_EN_CHECKOUT_URL` on that Worker using the two dedicated Stripe Payment Links.
- The live link IDs in `wrangler.gene.jsonc` identify the ¥29 CNY and US$9 USD one-time products. Both links return to `https://sjqlab.top/gene-lab-2/index.html?session_id={CHECKOUT_SESSION_ID}`.
- For sandbox testing, use a separate Worker and set `STRIPE_MODE=test`, a restricted test key, both test link IDs and URLs, and the preview origin in `SITE_ORIGIN`. Set the lab's `gene-payment-api` meta tag to the verification Worker URL. Check checkout return, delayed confirmation and refund handling before setting the production meta tag.
