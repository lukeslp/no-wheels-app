# No Wheels

Where could you be by midnight without driving?

Fixture prototype of a same-day escape board for Seattle: flights, trains, buses, and ferries you might still make. Not a booking app — a fun “what if,” with honest labels about what the data actually knows.

## Run

```bash
npm install
npm start
```

Then press `i` for iOS Simulator, `a` for Android, or scan the QR code with Expo Go.

```bash
npm run typecheck
```

## What this prototype tests

- Emotional home: **You can still leave today.** / **GET ME OUT OF HERE**
- Leave window: ready now / 30 min / 1 hour
- Return vibe: tonight / tomorrow / weekend / one-way
- Multimodal board (max 5), truth labels, optional rough fares
- Operator handoff only — no checkout

## Stack

- Expo (React Native) + Expo Router
- TypeScript
- Static Seattle fixtures in `src/data/fixtures.ts`

## Product stance

Prices are optional enrichment, never the product. Every card carries truth labels (`Live`, `Scheduled`, `Delayed`, `Seats unknown`, `Check operator`, `Fare available`). If nothing honest remains, the empty state says so.

## Next

1. Put the board in front of people and see if they spin it again.
2. Spike schedule APIs (FlightAware / Cirium / OAG) + GTFS (Transitland / Navitia).
3. Keep the same `Escape` type when live data arrives.
