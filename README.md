# Renewly
Warns you before a free trial or offer becomes a full-price charge.

## Features
Login, subscriptions, monthly and yearly totals, trial warnings, money saved, calendar reminders, Gmail scan with user confirmation.

## Technologies and architecture
MongoDB, Express, React (Vite), Node.js. React → Express API → MongoDB. The browser gets a read-only Google token; the server uses it once to read matching emails.

## Setup and run
1. Copy `.env.example` to `.env` in `server` and `client` and fill them in.
2. Google Cloud: enable Gmail API, add yourself as a test user, create a Web client with origin `http://localhost:5173`.
3. In `server` and `client`: `npm install`, then `npm run dev`. Tests: `npm test` in `server`.

## Known limitations
Email reading is rule-based and can be wrong. Only rupee prices are detected. Scans up to 15 emails. Gmail works only for approved test users. Renewly cannot cancel plans.

## Screenshots
(Add yours. Hide private email.)

## AI development experience
(Describe 3–5 real Code0 tasks and mention other AI tools used.)
