const express = require('express');
const http = require('http');
require('dotenv').config();

const host = process.env.HOST;
const port = process.env.PORT;
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' },
});

let players = {};
let bullets = [];
io.on('connection', (socket) => {
  console.log('user connected:', socket.id);

  players[socket.id] = {
    x: 100 ,
    y: 100 ,
    name: "players_" + socket.id.slice(0, 5),
  };

  io.emit('playersUpdate', players);

  socket.on('moving', (newpos) => {
    if (players[socket.id]) {
      players[socket.id] = newpos;
      io.emit('playersUpdate', players);
    }
  });
  
   
  socket.on("chat:connect", ({ to }) => {
  io.to(to).emit("chat:connect", socket.id);
});
socket.on("chat:disconnect", ({ to }) => {
  io.to(to).emit("chat:disconnect", socket.id);
});
socket.on("chatMessage", ({ to, message }) => {
  io.to(to).emit("chatMessage", {
    from: socket.id,
    message
  });
});

  socket.on('shoot', (bulletData) => {
    bullets.push({
      id: Date.now() + Math.random(),
        x: bulletData.x,
        y: bulletData.y,
        dir: bulletData.dir,
        owner: socket.id,
    });
      });
     

  socket.on('disconnect', () => {
    delete players[socket.id];
    io.emit('playersUpdate', players);
    console.log('user disconnected:', socket.id);
  });
  
});
setInterval(() => {
      io.emit('bulletsUpdate', bullets);
     },50);
 server.listen(port, host, () => {
  console.log(`Server running at http://${host}:${port}/`);
});

