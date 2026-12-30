[Afterburn](../README.md) / Engineering notes

# How a flight becomes a frame

An input has to reach three different parts of the game. Pulling back changes the aircraft's motion, moves the cockpit stick and rotates the surfaces on the model. Sending the same state to a second pilot makes that change visible from another aircraft.

```mermaid
flowchart LR
  A[Keyboard and cockpit] --> B[System interlocks]
  B --> C[Ammo.js physics]
  C --> D[Aircraft state]
  D --> E[Instruments and radar]
  D --> F[Airframe and camera]
  D --> G[Network adapter]
  G --> H[Remote pose interpolation]
  H --> F
  I[Terrain heights] --> C
  I --> E
  I --> J[Three.js world]
  F --> J
```

## Preserve the handling

[flight.js](../src/flight.js) ports the upstream aircraft dynamics to Three.js and Ammo.js. The simulation advances at 60 Hz with Bullet substeps for wheel contact. The scene uses negative Z as forward while the Bullet vehicle uses positive Z. The coordinate conversion keeps the two aligned.

[systems.js](../src/systems.js) tracks starter engagement, RPM, power and alignment separately. The game loop checks readiness before advancing the aircraft. That separation lets the cockpit enforce a startup sequence while keeping the same takeoff behavior after brake release.

The [flight tests](../src/flight.test.js) exercise identical controls at 30, 60 and 120 Hz, plus steering, touchdown and braking. The [systems tests](../src/systems.test.js) check early inputs and shutdown interlocks.

## Draw the world once, use it three ways

[world.js](../src/world.js) mixes sampled alpine heights with procedural ridges and a coastline mask. Its elevation function feeds ground clearance checks and the [map atlas](../src/radar.js). The radar crops and rotates this atlas around the player. The full chart displays it north-up.

The water shader uses a precomputed distance from land for shallows and foam. Cloud lighting samples a moving 3D noise field. [airport.js](../src/airport.js) groups repeated building parts into instanced meshes, reducing the work of drawing hangars and windows. Airport scenery is separate from the original runway collision surface.

## Two transports, one cockpit

| | Node and WebSockets | Worker and D1 |
| --- | --- | --- |
| Client | Browser WebSocket | [CloudRoom](../src/room.js) |
| Server | [server.js](../src/server.js) | [worker.js](../cloud/worker.js) |
| Room state | In process, two sockets | Two seat records keyed by room |
| Hit checks | Server projects the target onto the transmitted firing direction | Client reports cumulative hits |
| Trade-off | Low latency, one server instance | Works across requests, with more delay and database writes |

Each pose carries position, orientation, speed, gear state, throttle, afterburner and control inputs. Position interpolation and quaternion rotation smooth the gaps between updates. The cloud adapter keeps only the freshest pose while a request is in flight. Cumulative hit counts preserve damage when several shots occur between requests.

Both transports trust some client input. Room codes are for casual invitations, not secure authentication. Competitive play would need an authoritative simulation and more validation. A server restart ends in-memory matches.

## Vercel website

[Afterburn on Vercel](https://afterburn-hornet.vercel.app/) serves the static game from `dist/client`. [vercel.json](../vercel.json) forwards requests for `/match` to the existing challenge Worker. This keeps room codes and aircraft state shared across both sites. The public Worker URL must remain available for multiplayer. Free flight and solo AI run entirely in the browser after the game assets load.

Run this check with Node 24 to create a temporary room, connect a pilot through each domain and verify that the two clients see the same match.

```bash
node cloud/room.test.mjs https://afterburn-hornet.vercel.app https://afterburn-hornet-7428.mapleadage512.chatgpt.site
```

## Cloud build

Run `npm run build:cloud`. The build copies browser resources into `dist/client`, adds a cloud-mode marker to the HTML and writes the Worker module to `dist/server/index.js`. It stages SQL migrations in `dist/.openai/drizzle`. A compatible host must provide the `ASSETS` static binding and a D1 database named by the `DB` binding. Apply [the migrations](../cloud/drizzle) in order before serving requests. No account-specific credentials or live room data are included.

For a Node host, install with `npm ci`, run `npm start` with `HOST=0.0.0.0` and the provider's `PORT`, and check `/healthz`. Forward WebSocket upgrades with the public host header. Use one instance because the rooms live in memory.

The challenge and WebSocket links refer to the original deployments. This standalone repository packages their source together. Pushing here does not redeploy either host.

## Where to explore next

- [game.js](../src/game.js) orchestrates missions, AI pursuit, shooting and cameras.
- [cockpit.js](../src/cockpit.js) builds the panel, switch hit targets and instrument textures.
- [jets.js](../src/jets.js) animates flight surfaces, gear, engine plumes and strobes.
- [integration.mjs](../integration.mjs) starts a disposable local server, checks asset responses and runs a full two-client round.
- [room.test.mjs](../cloud/room.test.mjs) exercises the Worker against an in-memory SQLite adapter. It checks seat allocation, room capacity, state exchange and the recorded result.
