# Mercuriale — an AI purchasing agent for artisan bakeries

*HETIC "AI Agents for Founders" · Team: Kevin, Corto, Evan, Faly · December 2026*

> **The AI reads and writes. The code calculates. The baker decides.**

**Try it:** https://mercuriale-demo.vercel.app/?demo=1 (interface with sample data) · live agent: private jury link · **Code, workflow & install guide:** https://github.com/kevin91420/mercuriale (folder `rendu-final/`).

Detailed documentation is in French in the `rendu-final/` folder; every file starts with an English summary.

---

## Inspiration

Raw materials are about **28 % of a French bakery's revenue** (FranceAgriMer / Agrex Consulting, 2022). They are bought from millers and wholesalers who change prices often, in small steps, on different pack sizes: a 25 kg sack, a 2 kg butter sheet, a 10 L egg bag-in-box. To know whether a price really went up, you have to dig out the old invoice, convert everything to price per kilo and compare with other suppliers. A baker we interviewed works with several suppliers and negotiates herself, but checking every invoice this way takes time each week, so it rarely gets done and price rises go unnoticed.

## What it does

1. The baker **takes a photo** of a supplier invoice, or uploads a quote or a price list ("mercuriale"), from a mobile web app. One button for every document type.
2. **Gemini reads** the document and returns structured lines; it also recognises whether it is an invoice, a quote or a price list.
3. **The baker checks the reading** in the app (human checkpoint): each line next to the original document, doubtful lines highlighted, one-tap fixes (pack size, weight, amount, date, "not a product"), confirm the document type, then validate or refuse. **Nothing is saved before that.**
4. **Code calculates** the price per kg, litre or unit, and compares it with the previous price, with other suppliers, and with French market indices (INSEE) **over the same period**.
5. If a price rises by more than 3 % and costs at least €5 a month (or is more than 3 % cheaper elsewhere), the baker gets a **clear alert**: how much it costs per month, who is cheaper, what the market did.
6. **The baker decides**: Negotiate, Switch supplier or Keep. To negotiate, the app shows a polite draft message that **the baker sends personally**. Mercuriale never contacts suppliers.

Example from our test set: butter goes from €8.20 to €9.30/kg (+13.4 %). On 220 kg a month that is **€242 more per month**, while another supplier sells it at €8.35/kg and the French butter index moved +1.1 % over the same weeks.

## How we built it

![Architecture](schema/schema-architecture.png)

- **Mobile web app**: a single HTML/CSS/JavaScript file, no framework, hosted on **Vercel**. Phone-first, five screens.
- **n8n Cloud**: one workflow (117 nodes, named and numbered in French) holds all the logic: file checks, AI calls, calculations, the human validation (an n8n *Wait* node, up to 7 days), alerts and decisions, plus daily and weekly schedules.
- **Google Gemini 3.5 Flash-Lite**: reads photos and PDFs into JSON, writes alerts, negotiation drafts and the Monday summary. Never calculates. No tools.
- **Supabase (Postgres)**: 7 tables; Row Level Security on with no policy, so only n8n can read or write. The app never talks to the database.
- **INSEE and ECB public APIs**: 33 French price series and the EUR/USD rate, cached once a day.
- **Security**: key stored in the n8n credential vault and checked by every webhook, CORS lock, 14 uploads per 24 h, real file type checked before the AI, prompt-injection defences (document text is data, never instructions; AI output filtered in code; suspicious documents flagged red), uploaded files deleted after 8 days.

## Human judgment

| The agent does | The baker decides | Why |
| --- | --- | --- |
| Reads, copies, converts, compares, writes | **Is this reading right?** | A "2 kg" read as "2 g" creates a fake price rise and a wrong message to a supplier. The baker knows the products. |
| Proposes a document type | **Invoice, quote or price list?** | An invoice is a price *paid* (can trigger an alert); a quote is a price *offered* (comparison only). Ambiguous documents block validation until the baker chooses. |
| Proposes three options, picks none | **What do I do about this rise?** | The agent sees prices, not quality, supplier relationships or delivery terms. "Keep" can be the right answer. |

The agent never saves a price, picks a decision, contacts a supplier, or validates a reading because time ran out. Every way of saying no was tested on the real workflow (refusal, double validation, double decision, change of mind, missing key, booby-trapped invoices). Details: `09_Human-Judgment.md`.

## Responsible AI

- **Data**: purchase documents, the lines read from them, alerts and decisions. No customer or payment data. **All demo data is fictional.**
- **Privacy**: documents go to Gemini (reading), n8n (traces) and Supabase (AWS London). The demo uses the **Gemini free tier**, where Google may use inputs to improve its products and which Google does not allow for apps offered in the EEA: fine for fictional invoices, **not** for real ones. Production switches to the paid tier under Google's Data Processing Addendum (see `07_IA-utilisee-et-DPA.md`).
- **Known limits**: one bakery with a shared key, free AI quota (14 documents a day), market indices are trends with a two-month lag, product matching by name, unit and family.
- **Biases**: clean synthetic test invoices (reading results probably optimistic), one baker interviewed, few products and suppliers, "€ per month" assumes a normal month.
- **Failure cases seen**: a blurry photo read "confidently" with a wrong invoice number (caught because the baker refused it), AI texts with a wrong number (replaced by our check), a wrong human correction accepted. Details: `10_Responsible-AI.md`.

## Time saved

| | By hand | With Mercuriale |
| --- | --- | --- |
| Checking a week's invoices | 30 min | 6 min |
| Per month | 2 h 10 | 26 min |
| Per year | 26 h | 5 h 12 |

**24 minutes saved a week (−80 %), 20 h 48 a year**, worth €332.80 at €16 an hour (minimum wage including employer contributions). Cautious estimate, not yet timed with real bakers (protocol ready). The bigger gain is money: one hidden rise like the butter one costs €242 a month. With a €300,000-revenue bakery saving 2 % on raw materials (€1,680 a year), Mercuriale is worth about €2,013 a year; we propose 15 % of that, **€25 excl. VAT per month**. Details: `08_Time-saved-et-pricing.md`.

## AI disclosure

- **In the agent**: Google **Gemini 3.5 Flash-Lite**, Gemini API free tier (AI Studio key in n8n). Three uses: reading (1 call per document, sometimes 1 retry), alert writing (1 call per document with alerts), Monday summary (1 call a week). **1 to 3 calls and ≈ 4,000–7,000 tokens per document**, ≈ 0.5 US cent on the paid tier.
- **To build it**: **Claude (Anthropic, Claude Opus 5.5) via Claude Code** for the app, the n8n workflow, SQL, tests and documents; **Gemini** (Google app) for three critical reviews; **ElevenLabs** and **Kling 3.0** (via Higgsfield) for the voice and some ambience shots of our November presentation video. Every output was reviewed and tested by the team. Full statement: `06_AI-Disclosure-Statement.md`.

## Challenges we ran into

- **Making the AI never calculate**: a check node compares every price, percentage, amount and date in Gemini's text with the computed values and swaps in a template text if anything differs.
- **Comparing like with like**: same product under different names and pack sizes; we normalise to kg / L / unit and match on name, unit *and* family (never butter against cream).
- **Market comparison over the same duration**: we first compared a three-week supplier rise with a one-year index; now always the same period.
- **Prompt injection through a photo**: hidden white text, SQL, "ignore your instructions" — tested and handled.
- **Free quota**: 20 calls per day per model, which shaped our upload limit and model choice.

## Accomplishments we're proud of

- A complete agent that works end to end on a phone, with a real human checkpoint, not a "click OK" formality.
- On our reference invoice, all 6 quality thresholds met: 5/5 lines read, 4/4 prices per kilo exact to the cent, 2/2 rises detected, no false alert, no invented number, nothing saved without validation. On the 13-document test set: cream (+6.1 %), sugar (+5.4 %) and butter (+13.4 %, €242/month) found exactly; a +2 % rise below the threshold correctly ignored; re-sent invoices, double validation and double decision blocked.
- Explainable by design: anyone can open the n8n workflow and see, node by node, what the AI did and what the code did.

## What we learned

The AI is the easy part; the hard part is everything around it: checking its output, keeping the human in charge without slowing them down, and being honest about what the numbers mean.

## What's next

Paid Gemini tier and signed DPAs, EU database, one account per bakery, real photos from real bakeries and timed tests, configurable thresholds, auto-validation of clean invoices with a 48 h undo, delivered-vs-ordered quantity checks, margin impact ("your croissant now costs 2 cents more"), accounting export.

## Built with

n8n · Google Gemini 3.5 Flash-Lite · Supabase (Postgres) · Vercel · HTML/CSS/JavaScript · INSEE BDM API · ECB API · Claude Code
