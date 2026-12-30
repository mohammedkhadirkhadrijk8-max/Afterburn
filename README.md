<div align="center">

# Afterburn

**Start a Hornet from a cold cockpit, take off over a mountain archipelago and hunt an AI rival or a friend in a radar-guided dogfight.**

**[Play Afterburn on Vercel](https://afterburn-hornet.vercel.app/)** · [Challenge entry](https://afterburn-hornet-7428.mapleadage512.chatgpt.site/) · [Play the WebSocket version](https://afterburn-astra.onrender.com/) · [Flight guide](docs/FLIGHT-GUIDE.md) · [Engineering notes](docs/ENGINEERING.md)

[![Afterburn mission menu with a Hornet banking over the islands](docs/images/menu.jpg)](https://afterburn-hornet.vercel.app/)

[![Flight checks](https://github.com/mohammedkhadirkhadrijk8-max/Afterburn/actions/workflows/checks.yml/badge.svg)](https://github.com/mohammedkhadirkhadrijk8-max/Afterburn/actions/workflows/checks.yml)
![JavaScript](https://img.shields.io/badge/JavaScript-152534?logo=javascript)
![Three.js](https://img.shields.io/badge/Three.js-152534?logo=threedotjs)
![Ammo.js](https://img.shields.io/badge/Ammo.js-Physics-e75b32)
![Multiplayer](https://img.shields.io/badge/Multiplayer-2_pilots-156657)

</div>

## Why I built it

I'm **Mohammed Khadir Khadri JK**, a student who built Afterburn with ChatGPT and Codex for the [Astra 6.3 Game Builders Challenge](https://astragamechallenge.com/submit) in December 2026. I wanted a friend to be able to open a link, climb into a fighter and get airborne without installing a simulator.

One design decision shaped the project. I wanted the first flight to begin on the runway. That meant making the cockpit useful before the aircraft even moved. The switches needed to affect engine speed, the displays needed to respond to power, and the player needed a way to find the airport again. For friends who just want a quick match, combat modes start with both engines running.

I started with [Ren Jianfeng’s F18 Flight Simulator](https://github.com/renjianfeng/F18FlightSimulator-ammojs). Its aircraft, airport, audio and flight dynamics provided the foundation. My work with Codex focused on the Three.js world, cockpit interactions, navigation, combat and online play. [Credits and asset sources](src/CREDITS.md) document the starting material.

## Choose a mission

Use a desktop browser with WebGL 2, a keyboard and a mouse. No player account is required.

| Mission | Your objective | First move |
| --- | --- | --- |
| Free flight | Take off, explore the islands and land back at base. | Follow the highlighted battery and engine switches. |
| Solo vs AI | Score ten cannon hits before the computer pilot does. | Hold Shift on the runway, then follow the red diamond after takeoff. |
| Multiplayer | Fly a one-on-one match with a friend. | Leave the room code blank, choose **Join Room** and copy the invite. |

**For your first flight**, try Solo vs AI. Hold **Shift** until the jet reaches about 260 km/h, tap **S** to lift the nose, then press **G** to retract the gear. Release Shift to hold power. Press **V** for the chase camera and **M** for the map. [See every control and the manual startup sequence](docs/FLIGHT-GUIDE.md).

## From the cockpit to the islands

### A cockpit that starts dark

| Cold start | Right console |
| --- | --- |
| ![Startup checklist showing the battery switch and both engines at zero RPM](docs/images/startup.jpg) | ![Right console switches for displays, lights and audio](docs/images/console.jpg) |
| Start each engine separately. The starter waits for auxiliary power and the idle control requires 15% RPM. | Press **]** to inspect the right console. Click a switch to control the HUD, instrument displays, lighting or audio. |

The cold start is a simplified game mechanic. The parking brake keeps the jet in place while the engines stabilize and navigation aligns. The same flight model takes over after release in every mode.

### A runway worth finding again

![Aerial view of the runway with hangars, terminal buildings, tower and forest](docs/images/airport.jpg)

The airport sits between mountain ridges and open water. Look for the twin rows of hangars, a rotating radar bar, flashing tower beacon and runway touchdown markings. The runway supports takeoff and landing. The additional buildings are visual scenery.

### Two ways to read the same terrain

| Heading-up radar | North-up chart |
| --- | --- |
| ![Cockpit radar and a tracked AI aircraft](docs/images/radar.jpg) | ![Full island chart showing the runway, pilot and opposing aircraft](docs/images/map.jpg) |
| The 10 km scope turns with the aircraft. Distant contacts stay on the edge. | The 120 km chart keeps north fixed. The amber runway helps you plan a return approach. |

Both views sample the rendered terrain. Press **M** again to close the chart. The aircraft keeps moving while you study it.

### Weather, mountains and afterburner

![Hornet with twin exhaust plumes above a reflective sea and snow-covered ridges](docs/images/hornet.jpg)

The fictional islands combine Swiss Alps elevation samples with procedural ridges, valleys and irregular shores. Rock layers and snow vary with elevation and slope. Ray-marched clouds cast drifting shadows. Near the coast, a distance field controls the change from deep water to shallows and foam.

### Fly with a friend

![Two Hornets alongside each other on the runway in a multiplayer room](docs/images/multiplayer.jpg)

Open **Multiplayer**, create a room and send the copied link. Your friend opens it and selects **Join Room**. The game starts when both pilots connect. Get within 1.8 km, line up the target and hold **F** to fire. Each hit costs ten hull points.

The [Vercel website](https://afterburn-hornet.vercel.app/) and [challenge entry](https://afterburn-hornet-7428.mapleadage512.chatgpt.site/) share multiplayer rooms. The [Render version](https://afterburn-astra.onrender.com/) runs a separate WebSocket server. Use its invite link if you start a match there.

## Play online

Open **[afterburn-hornet.vercel.app](https://afterburn-hornet.vercel.app/)** in a desktop browser. Choose **Free flight** to start from a cold cockpit or **Solo vs AI** to begin with both engines running.

## Run locally

Install Node.js 24 and Git. The repository includes the game assets.

```bash
git clone https://github.com/mohammedkhadirkhadrijk8-max/Afterburn.git
cd Afterburn
npm ci
npm start
```

For development, open the local address printed by the server on port 8081. Local invites are limited to your own computer. Use the [public website](https://afterburn-hornet.vercel.app/) when inviting friends online.

| Command | Purpose |
| --- | --- |
| `npm test` | Check engine interlocks, flight dynamics, landing, cloud rooms and a complete two-client WebSocket round. |
| `npm run lan` | Host on a trusted private network using the address printed in the terminal. |
| `npm run build:cloud` | Assemble the Worker and browser files under `dist/`. See the [binding requirements](docs/ENGINEERING.md#cloud-build). |

## What I learned

- **Responsiveness and physics run on different clocks.** A fixed simulation step keeps the jet's response consistent when the graphics frame rate changes.
- **A feature needs a visible consequence.** The manual start became understandable once every switch changed a lamp, display, sound or checklist step.
- **An invite link is part of the game.** A localhost link worked in another tab and failed for a friend. Testing with two independent clients and a signed-out browser became part of the release process.

[Read the engineering walkthrough](docs/ENGINEERING.md) · [Flight guide](docs/FLIGHT-GUIDE.md) · [Terrain attribution](src/TERRAIN.md)

---

**Project scope** · An educational browser game with simplified aircraft systems and casual multiplayer. It is unsuitable for real flight training. Third-party code and assets retain their respective terms. No blanket redistribution license is granted for the combined asset collection.
