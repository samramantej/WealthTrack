# WealthTrack

WealthTrack is a full-stack paper trading platform that simulates professional wealth management. A fund manager controls the platform, manages client accounts, and executes real stock trades on their behalf using live NYSE market data. Clients get their own private portal to track their portfolio in real time. No real money is involved.

---

## What It Does

Most retail investors don't know how to trade stocks. WealthTrack solves this by putting a fund manager in control. The fund manager onboards clients, allocates virtual capital to their accounts, and makes investment decisions on their behalf. Clients log in to see exactly what their money is doing — their holdings, profit and loss, trade history, and a direct line of communication with their fund manager.

Think of it as a simulation of how a real wealth management firm operates, built from scratch with a modern web stack.

---

## The Fund Manager

When the fund manager logs in, they land on an admin panel with full control over the platform.

They can add new clients by filling out a profile — name, age, occupation, annual income, address, gender, and a profile photo. Each client gets a unique email and password, which the fund manager hands off so the client can access their own portal.

Once a client is onboarded, the fund manager deposits virtual cash into their account and begins executing trades on their behalf. The system fetches the live market price at the moment of execution, deducts the cost from the client's cash balance, and records everything automatically.

The admin panel also includes an overview tab showing a bird's-eye view of all clients — total assets under management, combined P&L, number of holdings, and trade count per client. Everything updates every 10 seconds without needing to refresh the page.

---

## The Client

When a client logs in, they see their own private portal. Four summary cards at the top show their total portfolio value, cash balance, market value of holdings, and overall profit or loss — color coded green or red depending on performance.

In the Holdings tab, they see a live table of every stock they own — the ticker, company name, number of shares, average buy price, current market price, market value, P&L in dollars, and percentage change. These numbers update in real time as stock prices move.

The Trade History tab shows a full log of every buy and sell executed on their behalf, with timestamps, prices, and totals.

The Messages tab is a direct chat with the fund manager. New messages are highlighted in bold and marked with a badge. Sent messages show delivered and read receipts, similar to iMessage.

The Your Info tab shows the client's personal profile. Annual income is hidden by default behind a Show button for privacy.

---

## Stock Market Data

WealthTrack tracks 10 NYSE-listed Canadian companies using the Finnhub API, with prices refreshing every 10 seconds.

| Ticker | Company |
|--------|---------|
| RY | Royal Bank of Canada |
| TD | TD Bank |
| SHOP | Shopify |
| BMO | Bank of Montreal |
| ENB | Enbridge |
| AEM | Agnico Eagle Mines |
| CM | CIBC |
| BNS | Scotiabank |
| CNQ | Canadian Natural Resources |
| SU | Suncor Energy |

---

## Tech Stack

- **Frontend:** React.js
- **Backend:** Node.js + Express
- **Database:** MongoDB
- **Authentication:** JWT + bcrypt
- **Market Data:** Finnhub API
- **Containerization:** Docker

---

## Author

Mantej Singh Samra— built March 2026 and continuing...
