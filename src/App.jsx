import React, { useEffect, useRef, } from 'react'
import * as PIXI from 'pixi.js';
import io from 'socket.io-client';
import { useState } from 'react';
 
const socket = io('http://localhost:3000');

const App = () => {
  const pixiContainer = useRef(null);
  const appRef = useRef(null);
  const graphicsRef = useRef({ });
  const myId = useRef(null);
  const playersRef = useRef({ });
  const bubbleRef = useRef([]);
  const worldRef = useRef(null);
  const key = useRef({});
  const bulletsRef = useRef([]);
  const bulletsGraphicsRef = useRef({});
  const lastSceneRef = useRef(0);
  const connectionsRef = useRef({});
  const CHAT_RADIUS = 150;
  
  const [players, setPlayers] = useState({});
  const [activeChat, setActiveChat] = useState(false);
   function getDistance(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

  useEffect(() => {
    let app;
    const initpixi = async () => {
     app = new PIXI.Application()
    await app.init({
      width: 800 ,
      height: 600,
      background: 0x000011 ,
     });
      appRef.current = app;
     const world = new PIXI.Container();
     worldRef.current = world;
     app.stage.addChild(world);
     

     const grid= new PIXI.Graphics();
     const worldWidth = 2000;
     const worldHeight = 2000;
     grid.setStrokeStyle({width:1, color: 0x222244,
  alpha: 0.5});
     for(let x = 0 ; x <= worldWidth; x +=100) {
      grid.moveTo(x, 0);
      grid.lineTo(x, worldHeight);
     }
     for(let y = 0 ; y <= worldHeight; y +=100) {
      grid.moveTo(0, y);
      grid.lineTo(worldWidth, y);
     }
     grid.stroke();
      grid.x = -worldWidth/2;
      grid.y = -worldHeight/2;
     world.addChild(grid);
    
    pixiContainer.current.appendChild(app.canvas);
    
    
    app.ticker.add(() => {
      const bubbles = bubbleRef.current;
      for(let i = bubbles.length -1; i >= 0; i--) {
        const bubble = bubbles[i];
        const player = graphicsRef.current[bubble.playerId];
        if(!player) continue;
        bubble.text.x = player.x;
        bubble.text.y = player.y -40;
        bubble.text.alpha = bubble.life / 180;
        bubble.life--;
         if(bubble.life <= 0) {
          worldRef.current.removeChild(bubble.text);
          bubbles.splice(i,1);
        }
      }

      
       for(let i = bulletsRef.current.length -1; i >= 0; i--) {
        const d = bulletsRef.current[i];
        let g = bulletsGraphicsRef.current[d.id];
        if(!g) {
          g = new PIXI.Graphics();
          g.beginFill(0xffff00);
          g.drawCircle(0, 0, 5);
          g.endFill();
          worldRef.current.addChild(g);
          bulletsGraphicsRef.current[d.id] = g;
        }
        d.x += d.dir.x * 10;
        d.y += d.dir.y * 10;
        g.x = d.x;
        g.y = d.y;
        if(Math.abs(d.x) > 1200 || Math.abs(d.y) > 1200) {
          worldRef.current.removeChild(g);
          delete bulletsGraphicsRef.current[d.id];
          bulletsRef.current.splice(i,1);
        }}
        const me = playersRef.current[myId.current];
      if(me) {
       let moved = false;
       let newpos= {...me};
       
      if (key.current['ArrowUp']) {newpos.y -= 5;moved = true;}
      if (key.current['ArrowDown']) {newpos.y += 5; moved = true;}
      if (key.current['ArrowLeft']) {newpos.x -= 5; moved = true;}
        if (key.current['ArrowRight']) {newpos.x += 5; moved = true;}
        newpos.x = Math.max(-1000, Math.min(1000, newpos.x));
       newpos.y = Math.max(-1000, Math.min(1000, newpos.y));

        if(moved && Date.now() - lastSceneRef.current > 50) 
          { socket.emit('moving', newpos);
            lastSceneRef.current = Date.now();
    }
    const myDistance = playersRef.current[myId.current];
if (myDistance) {
  for (let id in playersRef.current) {
    if (id === myId.current) continue;

    const other = playersRef.current[id];
    const distance = getDistance(myDistance, other);

    const alreadyConnected = connectionsRef.current[id];

    if (distance < CHAT_RADIUS) {
      if (!alreadyConnected) {
        connectionsRef.current[id] = true;

        socket.emit("chat:connect", { to: id });

        console.log("Connected to", id);
      }
    } else {
      if (alreadyConnected) {
        delete connectionsRef.current[id];

        socket.emit("chat:disconnect", { to: id });

        console.log("Disconnected from", id);
      }
    }
  }
}
       
       for(let id in playersRef.current) {
          const playerData = playersRef.current[id];
        
          const g = graphicsRef.current[id];
          if(!g) continue;
           const targetX = playerData.x;
           const targetY = playerData.y;
           g.x += (targetX - g.x) * 0.1;
           g.y += (targetY - g.y) * 0.1;
    } 
      }});
    };
    
    initpixi();
  

    socket.on('connect', () => {
      myId.current = socket.id;
      
      setPlayers(prev=>({...prev}));
    });

    socket.on('playersUpdate', (updatedPlayers) => {
      
      playersRef.current = updatedPlayers;
      setPlayers({...updatedPlayers});
    });
    socket.on('bulletsUpdate', (Bullets) => {
      bulletsRef.current = Bullets;
    });
    socket.on("chat:connect", ({ from }) => {
  connectionsRef.current[from] = true;
  setActiveChat(Object.keys(connectionsRef.current).length > 0);
});

socket.on("chat:disconnect", ({ from }) => {
  delete connectionsRef.current[from];
  setActiveChat(Object.keys(connectionsRef.current).length > 0);
});
    socket.on('chatMessage', ({from, message}) => {
      
    const player = graphicsRef.current[from];
    
    const text = new PIXI.Text(message, {
      fontSize: 14,
      fill: 0xffffff,
      stroke: 0x000000,
      strokeThickness: 3,
    });
    text.anchor.set(0.5);
    text.x = player?player.x : 0;
    text.y = player?player.y -40 : 0;
    if(worldRef.current){
      worldRef.current.addChild(text);
    }

    bubbleRef.current.push({
      text,
      playerId: from,
      life:180
    });
  });
    const handleKeyDown = (e) => {
      key.current[e.key] = true;
    }
    const handleKeyUp = (e) => {
      key.current[e.key] = false;
    }
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
     const handleClick= (e) => {
      if(!appRef.current) return;
      const rect = appRef.current.canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
       const meclick = playersRef.current[myId.current];
      if(meclick) {
      const worldClickX = clickX -  worldRef.current.x;
      const worldClickY = clickY -  worldRef.current.y;
       const dX = worldClickX - meclick.x;
       const dY = worldClickY - meclick.y;
       const distance = Math.sqrt(dX * dX + dY * dY);
       if(distance ===0 ) return;
       const dir = {x: dX/distance, y: dY/distance};
        socket.emit('shoot', {
          x: meclick.x,
          y: meclick.y,
          dir:dir
        });
      }
    }
    
    window.addEventListener('click', handleClick);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('click', handleClick);

       socket.off('connect');
        socket.off('playersUpdate');
        socket.off('chatMessage');
        socket.off('bulletsUpdate');
        socket.off("chat:connect");
        socket.off("chat:disconnect");
        if(appRef.current) {
       appRef.current.destroy(true,true);
      };
    };
    }, []);

  useEffect(() => {
    const world = worldRef.current;
    if(!world) return;
     for(let id in graphicsRef.current) {
      if(!players[id]) {
        world.removeChild(graphicsRef.current[id]);
        delete graphicsRef.current[id];
      }
    }

    for(let id in players) {
;
      let playerGraphics = graphicsRef.current[id];
      if(!playerGraphics) {
        playerGraphics = new PIXI.Graphics();
        const isMe = id === myId.current;
        playerGraphics.beginFill(
          isMe ? 0x00ff00 : 0xff0000)
        playerGraphics.drawCircle(0, 0, 20);
        playerGraphics.endFill();
        world.addChild(playerGraphics);
        graphicsRef.current[id] = playerGraphics;
      }
    }
    const  me = playersRef.current[myId.current];
    if(me){
      const app = appRef.current;
      const centerX = app.screen.width / 2;
      const centerY = app.screen.height / 2;
      const offsetX = centerX - me.x;
      const offsetY = centerY - me.y;
      const smooth = 0.15
      world.x += (offsetX-world.x) * smooth;
      world.y += (offsetY-world.y) * smooth;
    }

  }, [players]);
    
  return (
    <div
    style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      minHeight: "100vh",
      background: "#111"
    }}
    >
        <h1 style={{ color: 'white', textAlign: 'center' }}>
          Welcome to COSMOS
        </h1>
        <div 
         ref={pixiContainer} 
         style={{
         width: "800px",
         height: "600px",
        margin: "0 auto",
         border: "2px solid red",
         backgroundColor: "#000011",
        alignItems: "center",
         display: "flex",
         justifyContent: "right",
         position: "relative",
         overflow: "hidden",
      }}
      />{activeChat && (
        <input type="text"
          placeholder="Type message and press Enter"
           style={{
        position: "absolute",
        bottom: "10px",
      left: "50%",
      transform: "translateX(-50%)",
      padding: "8px 12px",
      width: "250px",
      background: "rgba(0,0,0,0.6)",
      color: "white",
      border: "1px solid #555",
      borderRadius: "6px"
    }}
    onKeyDown={(e) => {
      if(e.key === 'Enter'){
        const message = e.target.value.trim();
        if(!message) return;
        Object.keys(connectionsRef.current).forEach((id) => {
          socket.emit('chatMessage', {to: id, message});
        });
        e.target.value = '';
      }
      }}
      />
    )};
    <div style={{color: "white", marginTop: "10px"}}>
      {activeChat ? "🟢 Connected" : "🔴 No one nearby"}
    </div>
    </div>
  )
}

export default App
