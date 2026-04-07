# COSMOS

A small multiplayer game I’ve been working on using React, PixiJS and Socket.IO.

Nothing fancy yet, but you can move around, shoot, and chat with nearby players in real time.

---

## What it does

* Players can move around in a shared world
* You can shoot (bullets are synced)
* Chat works only when players are close to each other
* Camera follows your player
* Basic smoothing so movement doesn’t look too jumpy

---

## Tech used

* React (Vite)
* PixiJS for rendering
* Socket.IO for real-time stuff
* Node + Express for backend

---

## How to run it

### backend

```bash
cd server
npm install
npm start
```

runs on:

```
http://localhost:3000
```

---

### frontend

```bash
cd client
npm install
npm run dev
```

open:

```
http://localhost:5173
```

---

## Notes

* This is still a work in progress
* Code is not perfect, still cleaning things up
* Chat system is based on distance (just experimenting)

---

## Things I might add

* health / damage system
* better shooting mechanics
* map or obstacles
* maybe some kind of scoreboard

---

## why I made this

Just wanted to try building a real-time multiplayer game from scratch and understand how sockets + rendering work together.


