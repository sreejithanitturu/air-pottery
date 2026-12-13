# Gama Studio 🏺

**Your friend can see the target vase. You can only hear their clues. Can you sculpt it in 60 seconds?**

[**Play Gama Studio 🏺**](https://gama-studio-sreejitha.onrender.com/)

Gama Studio is a browser-based pottery studio and two-player game built by **[Sreejitha Nitturu (@sreejithanitturu)](https://github.com/sreejithanitturu)**. Shape spinning clay with a webcam pinch or a trackpad, paint directly onto the surface, and save pieces you can reopen and rotate.

## Solo Studio

- **Sculpt:** Point at a height on the clay. A gold ring shows the selected band. Pinch and move outward to widen it, or inward to narrow it. You can also click and drag with a trackpad or mouse.
- **Paint:** Choose a colour and brush size. Hold still while the wheel spins to paint a ring, slowly raise your finger to make a spiral, or pause the wheel to draw initials. Undo up to eight paint strokes.
- **Keep your work:** Name the vase and save it to **My Pottery Shelf**. Reopening it restores its shape, painted surface, and any signatures on its base.

## Play with Friends

1. Create a room and share its six-character code. One player chooses **Sculptor**, the other **Guide**. Talk in person or use a voice call.
2. The Guide sees the secret target beside a live view of the Sculptor’s clay. The Sculptor starts with a fresh cylinder and can position their hand before the round.
3. When both players click **Ready**, the 60-second countdown starts. The Guide describes the shape while the Sculptor tries to match it.
4. At time’s up, both players see the frozen result, a shape score, and feedback about the biggest difference. **Show outlines** overlays the two silhouettes.
5. Choose **Swap Roles** for a different target or **Decorate Together** to keep the attempt. The Guide paints first, **Pass the Brush** switches turns, and both players can sign the base and save their own copy.

## Run locally

Use **Node.js 24** and npm. The project was developed with Node.js 24.15.0.

```bash
git clone https://github.com/sreejithanitturu/air-pottery.git
cd air-pottery
npm ci
npm run dev
```

Open the **Local** URL printed in Terminal. The development server runs both the website and the multiplayer rooms.

For webcam controls, click **Enable hand controls** and allow camera access. Mouse and trackpad controls work without a webcam. To try multiplayer on one computer, open the same URL in two windows and join the same room. Side-by-side windows make the live shape changes easy to see.

## Run the production build

```bash
npm run build
npm start
```

Open **http://localhost:3000**. To host the app, run it as a Node.js web service with HTTPS and WebSocket support. The server reads the host’s `PORT` environment variable and serves the built frontend and multiplayer connection from one address.

## How it works

| Part | Implementation |
|---|---|
| 3D clay | React, Three.js, and React Three Fiber turn a profile of 25 radii into a hollow pot. Grabbing one band smoothly changes its neighbours. |
| Hand tracking | MediaPipe Hand Landmarker tracks the thumb and index finger locally. The pinch threshold is relative to palm width. Webcam video stays on the player’s device. |
| Surface painting | A raycast finds the point on the rotating clay beneath the brush. Strokes are drawn onto a canvas texture, so a painted mark stays on the same spot when the pot turns. |
| Multiplayer | Node.js and Socket.IO manage room codes, roles, live shape updates, the round deadline, and brush ownership. The server sends the secret target only to the Guide until the reveal. |
| Scoring | At each of the 25 heights, the smaller radius is divided by the larger radius. The average gives the shape score, with 100% reserved for an exact match. |
| Storage | The shelf saves each pot’s radii, paint texture, and base signatures in browser local storage. Rooms are held in server memory and end when both players leave or the server restarts. |

Saved pieces belong to the browser and site address where they were saved. After decorating on separate laptops, each friend can click **Save shared pot to my shelf** to keep a copy.
