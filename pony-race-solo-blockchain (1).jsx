import React, { useEffect, useRef, useState } from 'react';

export default function PonyRaceGame() {
  const canvasRef = useRef(null);
  const [gameOver, setGameOver] = useState(false);
  const [playerTime, setPlayerTime] = useState(0);
  const [difficulty, setDifficulty] = useState('Medium');
  const [gameStarted, setGameStarted] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(true);
  const [playerColor, setPlayerColor] = useState('#00ff00');
  const [obstacles, setObstacles] = useState([]);
  const [selectedDifficulty, setSelectedDifficulty] = useState('Medium');
  const [obstacleCount, setObstacleCount] = useState(0);
  const [nextObstacleIn, setNextObstacleIn] = useState(0);
  const [leaderboard, setLeaderboard] = useState([]);
  const [isTopScore, setIsTopScore] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [playerName, setPlayerName] = useState('');
  const [selectedAnimal, setSelectedAnimal] = useState('pony');
  
  // 7 Different animals
  const animalTypes = [
    { id: 'pony', name: '🐴 Pony', icon: '🐴' },
    { id: 'gorilla', name: '🦍 Gorilla', icon: '🦍' },
    { id: 'camel', name: '🐫 Camel', icon: '🐫' },
    { id: 'duck', name: '🦆 Duck', icon: '🦆' },
    { id: 'person', name: '🏃 Person', icon: '🏃' },
    { id: 'pepe', name: '🐸 Pepe', icon: '🐸' },
    { id: 'cat', name: '🐱 Cat', icon: '🐱' }
  ];
  
  // 7 Different pony colors
  const ponyColors = [
    { name: 'Emerald Green', color: '#00ff00', dark: '#006600', light: '#88ff88' },
    { name: 'Hot Pink', color: '#ff00ff', dark: '#cc00cc', light: '#ff88ff' },
    { name: 'Sky Blue', color: '#00bfff', dark: '#0066cc', light: '#88ddff' },
    { name: 'Sunset Orange', color: '#ff8800', dark: '#cc5500', light: '#ffbb66' },
    { name: 'Royal Purple', color: '#9966ff', dark: '#6633cc', light: '#bb99ff' },
    { name: 'Cherry Red', color: '#ff3333', dark: '#cc0000', light: '#ff8888' },
    { name: 'Golden Yellow', color: '#ffdd00', dark: '#ccaa00', light: '#ffee88' }
  ];
  
  // Difficulty settings
  const difficultyLevels = [
    { 
      name: 'Easy', 
      color: '#00ff00',
      icon: '😊',
      description: 'Simple paths',
      mazeComplexity: 0.3,
      mazeDensity: 0.3,
      obstacleCount: [2, 4],
      obstacleFrequency: [5000, 7000]
    },
    { 
      name: 'Medium', 
      color: '#ffaa00',
      icon: '🙂',
      description: 'Balanced',
      mazeComplexity: 0.5,
      mazeDensity: 0.5,
      obstacleCount: [3, 6],
      obstacleFrequency: [3000, 5000]
    },
    { 
      name: 'Hard', 
      color: '#ff6600',
      icon: '😰',
      description: 'Complex maze',
      mazeComplexity: 0.7,
      mazeDensity: 0.7,
      obstacleCount: [4, 8],
      obstacleFrequency: [2000, 4000]
    },
    { 
      name: 'Pro', 
      color: '#ff0000',
      icon: '💀',
      description: 'Insane!',
      mazeComplexity: 0.9,
      mazeDensity: 0.9,
      obstacleCount: [5, 10],
      obstacleFrequency: [1000, 3000]
    }
  ];
  
  const keysRef = useRef({});
  const startTimeRef = useRef(null);
  const timerIntervalRef = useRef(null);
  const mazeRef = useRef(null);
  const startPosRef = useRef({ x: 0, y: 0 });
  const finishPosRef = useRef({ x: 0, y: 0 });
  const obstacleTimerRef = useRef(null);
  
  const gameStateRef = useRef({
    player: {
      x: 60,
      y: 60,
      color: '#00ff00',
      running: false,
      finishTime: null,
      animal: 'pony'
    }
  });
  
  useEffect(() => {
    gameStateRef.current.player.color = playerColor;
    gameStateRef.current.player.animal = selectedAnimal;
  }, [playerColor, selectedAnimal]);

  const CELL_SIZE = 40;
  const COLS = 20;
  const ROWS = 15;
  const WALK_SPEED = 2;
  const RUN_SPEED = 4;

  // Connect Wallet (Mock - replace with real Web3)
  const connectWallet = async () => {
    setIsConnecting(true);
    setTimeout(() => {
      setWalletAddress('0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb');
      setIsConnecting(false);
      loadLeaderboard();
    }, 1000);
  };

  // Load leaderboard
  const loadLeaderboard = () => {
    // Mock data - in production, this will load from blockchain
    const mockData = [
      { address: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb', time: 12340, animal: 'pony' },
      { address: '0x8Ba1f109551bD432803012645Ac136ddd64DBA72', time: 13450, animal: 'duck' },
      { address: '0xdD2FD4581271e230360230F9337D5c0430Bf44C0', time: 14560, animal: 'pepe' },
      { address: '0x2546BcD3c84621e976D8185a91A922aE77ECEc30', time: 15670, animal: 'gorilla' },
      { address: '0x95222290DD7278Aa3Ddd389Cc1E1d165CC4BAfe5', time: 16780, animal: 'cat' },
      { address: '0xF977814e90dA44bFA03b6295A0616a897441aceC', time: 17890, animal: 'camel' },
      { address: '0x28C6c06298d514Db089934071355E5743bf21d60', time: 18900, animal: 'person' }
    ];
    setLeaderboard(mockData);
  };

  // Submit score
  const submitScore = (time) => {
    const isTop7 = leaderboard.length < 7 || time < leaderboard[6].time;
    setIsTopScore(isTop7);

    if (isTop7) {
      // In production: await contract.submitTime(selectedDifficulty, time, selectedAnimal)
      const newEntry = {
        address: walletAddress, // Full wallet address on blockchain
        time: time,
        animal: selectedAnimal // Store which animal they raced with
      };

      const updated = [...leaderboard, newEntry]
        .sort((a, b) => a.time - b.time)
        .slice(0, 7);
      
      setLeaderboard(updated);
      console.log('🏆 TOP 7 SCORE SUBMITTED TO BLOCKCHAIN!', newEntry);
    }
  };

  const generateMaze = (difficultyName) => {
    const diffSettings = difficultyLevels.find(d => d.name === difficultyName) || difficultyLevels[1];
    const maze = Array(ROWS).fill(null).map(() => Array(COLS).fill(1));
    
    const stack = [];
    const visited = Array(ROWS).fill(null).map(() => Array(COLS).fill(false));
    
    const startRow = Math.floor(Math.random() * (ROWS - 4)) + 2;
    const startCol = 1;
    
    maze[startRow][startCol] = 0;
    visited[startRow][startCol] = true;
    stack.push([startRow, startCol]);
    
    const directions = [[-2, 0], [2, 0], [0, -2], [0, 2]];
    
    while (stack.length > 0) {
      const [currentRow, currentCol] = stack[stack.length - 1];
      const shuffled = directions.sort(() => Math.random() - 0.5);
      let foundNext = false;
      
      for (const [dr, dc] of shuffled) {
        const newRow = currentRow + dr;
        const newCol = currentCol + dc;
        
        if (newRow > 0 && newRow < ROWS - 1 && 
            newCol > 0 && newCol < COLS - 1 && 
            !visited[newRow][newCol]) {
          
          maze[currentRow + dr/2][currentCol + dc/2] = 0;
          maze[newRow][newCol] = 0;
          visited[newRow][newCol] = true;
          stack.push([newRow, newCol]);
          foundNext = true;
          break;
        }
      }
      
      if (!foundNext) stack.pop();
    }
    
    const extraPaths = Math.floor(diffSettings.mazeComplexity * 30);
    for (let i = 0; i < extraPaths; i++) {
      const row = Math.floor(Math.random() * (ROWS - 2)) + 1;
      const col = Math.floor(Math.random() * (COLS - 2)) + 1;
      if (Math.random() > diffSettings.mazeDensity) {
        maze[row][col] = 0;
      }
    }
    
    for (let i = 0; i < COLS; i++) {
      maze[0][i] = 1;
      maze[ROWS - 1][i] = 1;
    }
    for (let i = 0; i < ROWS; i++) {
      maze[i][0] = 1;
      maze[i][COLS - 1] = 1;
    }
    
    let finishRow;
    do {
      finishRow = Math.floor(Math.random() * (ROWS - 4)) + 2;
    } while (Math.abs(finishRow - startRow) < 3);
    
    const finishCol = COLS - 2;
    maze[finishRow][finishCol] = 2;
    maze[startRow][startCol] = 0;
    maze[startRow][startCol + 1] = 0;
    maze[finishRow][finishCol - 1] = 0;
    
    startPosRef.current = { x: startCol, y: startRow };
    finishPosRef.current = { x: finishCol, y: finishRow };
    
    return maze;
  };

  const initializeGame = () => {
    setDifficulty(selectedDifficulty);
    mazeRef.current = generateMaze(selectedDifficulty);
    
    const startX = (startPosRef.current.x * CELL_SIZE) + CELL_SIZE / 2;
    const startY = (startPosRef.current.y * CELL_SIZE) + CELL_SIZE / 2;
    
    gameStateRef.current.player.x = startX;
    gameStateRef.current.player.y = startY;
    gameStateRef.current.player.finishTime = null;
    gameStateRef.current.player.animal = selectedAnimal; // Set the selected animal
    
    setPlayerTime(0);
    setGameOver(false);
    setGameStarted(false);
    setIsTopScore(false);
    startTimeRef.current = null;
    setObstacles([]);
    
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    if (obstacleTimerRef.current) clearTimeout(obstacleTimerRef.current);
  };
  
  const spawnRandomObstacle = () => {
    if (!mazeRef.current) return;
    
    const diffSettings = difficultyLevels.find(d => d.name === selectedDifficulty) || difficultyLevels[1];
    const validCells = [];
    
    for (let row = 1; row < ROWS - 1; row++) {
      for (let col = 1; col < COLS - 1; col++) {
        if (mazeRef.current[row][col] === 0) {
          const distFromStart = Math.abs(row - startPosRef.current.y) + Math.abs(col - startPosRef.current.x);
          if (distFromStart > 3) {
            validCells.push({ row, col });
          }
        }
      }
    }
    
    if (validCells.length > 0) {
      const [minObs, maxObs] = diffSettings.obstacleCount;
      const numObstacles = Math.floor(Math.random() * (maxObs - minObs + 1)) + minObs;
      const newObstacles = [];
      
      for (let i = 0; i < numObstacles && validCells.length > 0; i++) {
        const randomIndex = Math.floor(Math.random() * validCells.length);
        const cell = validCells.splice(randomIndex, 1)[0];
        
        newObstacles.push({
          row: cell.row,
          col: cell.col,
          id: Date.now() + i,
          type: Math.random() > 0.5 ? 'rock' : 'barrel'
        });
      }
      
      setObstacles(newObstacles);
      setObstacleCount(newObstacles.length);
      
      setTimeout(() => {
        setObstacles([]);
        setObstacleCount(0);
      }, 1500);
    }
  };

  useEffect(() => {
    initializeGame();
    loadLeaderboard();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === ' ') e.preventDefault();
      
      const key = e.key.toLowerCase();
      keysRef.current[key] = true;
      
      if (!gameStarted && !gameOver) {
        setGameStarted(true);
        startTimeRef.current = Date.now();
        
        timerIntervalRef.current = setInterval(() => {
          const elapsed = Date.now() - startTimeRef.current;
          if (!gameStateRef.current.player.finishTime) {
            setPlayerTime(elapsed);
          }
        }, 10);
        
        spawnRandomObstacle();
        
        const diffSettings = difficultyLevels.find(d => d.name === selectedDifficulty) || difficultyLevels[1];
        
        const scheduleNextObstacle = () => {
          const [minFreq, maxFreq] = diffSettings.obstacleFrequency;
          const nextSpawnDelay = Math.floor(Math.random() * (maxFreq - minFreq)) + minFreq;
          
          let countdown = nextSpawnDelay;
          const countdownInterval = setInterval(() => {
            countdown -= 100;
            setNextObstacleIn(Math.max(0, countdown));
            if (countdown <= 0) clearInterval(countdownInterval);
          }, 100);
          
          obstacleTimerRef.current = setTimeout(() => {
            spawnRandomObstacle();
            scheduleNextObstacle();
          }, nextSpawnDelay);
        };
        
        scheduleNextObstacle();
      }
      
      if (e.key === 'Shift' || e.key === ' ') {
        gameStateRef.current.player.running = true;
      }
    };

    const handleKeyUp = (e) => {
      if (e.key === ' ') e.preventDefault();
      
      const key = e.key.toLowerCase();
      keysRef.current[key] = false;
      
      if (e.key === 'Shift' || e.key === ' ') {
        gameStateRef.current.player.running = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (obstacleTimerRef.current) clearTimeout(obstacleTimerRef.current);
    };
  }, [gameStarted, gameOver, selectedDifficulty]);

  const movePlayer = (player, dx, dy) => {
    if (gameOver || player.finishTime) return;

    const speed = player.running ? RUN_SPEED : WALK_SPEED;
    const newX = player.x + dx * speed;
    const newY = player.y + dy * speed;

    const playerSize = 12;
    const points = [
      {x: newX - playerSize, y: newY - playerSize},
      {x: newX + playerSize, y: newY - playerSize},
      {x: newX - playerSize, y: newY + playerSize},
      {x: newX + playerSize, y: newY + playerSize}
    ];

    let canMove = true;
    for (let point of points) {
      const col = Math.floor(point.x / CELL_SIZE);
      const row = Math.floor(point.y / CELL_SIZE);

      if (row >= 0 && row < ROWS && col >= 0 && col < COLS) {
        if (mazeRef.current[row][col] === 1) {
          canMove = false;
          break;
        }
        
        const hitObstacle = obstacles.some(obs => obs.row === row && obs.col === col);
        if (hitObstacle) {
          canMove = false;
          break;
        }
      }
    }

    if (canMove) {
      player.x = newX;
      player.y = newY;
    }

    const col = Math.floor(player.x / CELL_SIZE);
    const row = Math.floor(player.y / CELL_SIZE);

    if (mazeRef.current[row][col] === 2 && !player.finishTime) {
      const finishTime = Date.now() - startTimeRef.current;
      player.finishTime = finishTime;
      setPlayerTime(finishTime);
      setGameOver(true);
      
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (obstacleTimerRef.current) clearTimeout(obstacleTimerRef.current);
      
      submitScore(finishTime);
    }
  };

  const update = () => {
    if (gameOver) return;

    const keys = keysRef.current;
    const { player } = gameStateRef.current;

    if (keys['w'] || keys['arrowup']) movePlayer(player, 0, -1);
    if (keys['s'] || keys['arrowdown']) movePlayer(player, 0, 1);
    if (keys['a'] || keys['arrowleft']) movePlayer(player, -1, 0);
    if (keys['d'] || keys['arrowright']) movePlayer(player, 1, 0);
  };

  const drawMaze = (ctx) => {
    if (!mazeRef.current) return;
    
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const x = col * CELL_SIZE;
        const y = row * CELL_SIZE;

        if (mazeRef.current[row][col] === 1) {
          ctx.fillStyle = '#444';
          ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);
          ctx.strokeStyle = '#666';
          ctx.strokeRect(x, y, CELL_SIZE, CELL_SIZE);
        } else if (mazeRef.current[row][col] === 2) {
          ctx.fillStyle = '#FFD700';
          ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);
          ctx.fillStyle = '#FF0000';
          ctx.font = 'bold 20px Arial';
          ctx.textAlign = 'center';
          ctx.fillText('🏁', x + CELL_SIZE/2, y + CELL_SIZE/2 + 7);
        } else {
          ctx.fillStyle = '#222';
          ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);
        }
      }
    }
    
    const startX = startPosRef.current.x * CELL_SIZE;
    const startY = startPosRef.current.y * CELL_SIZE;
    ctx.fillStyle = '#00FF00';
    ctx.font = 'bold 20px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('🚀', startX + CELL_SIZE/2, startY + CELL_SIZE/2 + 7);
    
    obstacles.forEach((obstacle) => {
      const x = obstacle.col * CELL_SIZE;
      const y = obstacle.row * CELL_SIZE;
      
      const flash = Math.sin(Date.now() / 100) * 0.3 + 0.7;
      const pulse = Math.sin(Date.now() / 150) * 4;
      
      ctx.fillStyle = `rgba(255, 0, 0, ${flash * 0.5})`;
      ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);
      
      if (obstacle.type === 'rock') {
        ctx.fillStyle = '#654321';
        ctx.fillRect(x + 4, y + 4 + pulse, 32, 32);
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(x + 6, y + 6 + pulse, 28, 28);
        ctx.fillStyle = '#A0522D';
        ctx.fillRect(x + 10, y + 10 + pulse, 20, 20);
        ctx.fillStyle = '#D2691E';
        ctx.fillRect(x + 8, y + 8 + pulse, 8, 8);
      } else {
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(x + 6, y + 4 + pulse, 28, 32);
        ctx.fillStyle = '#CD853F';
        ctx.fillRect(x + 8, y + 6 + pulse, 24, 28);
        ctx.fillStyle = '#2F4F4F';
        ctx.fillRect(x + 6, y + 12 + pulse, 28, 3);
        ctx.fillRect(x + 6, y + 22 + pulse, 28, 3);
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(x + 12, y + 8 + pulse, 4, 4);
      }
      
      ctx.strokeStyle = flash > 0.8 ? '#FF0000' : '#FFFF00';
      ctx.lineWidth = 4;
      ctx.strokeRect(x + 2, y + 2, CELL_SIZE - 4, CELL_SIZE - 4);
      
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('⚠️', x + CELL_SIZE/2, y + CELL_SIZE - 4);
    });
  };

  const drawPlayer = (ctx, player) => {
    const alpha = player.finishTime ? 0.5 : 1.0;
    ctx.globalAlpha = alpha;

    const animSpeed = player.running ? 80 : 200;
    const animFrame = Math.floor(Date.now() / animSpeed) % 4;
    const bounceOffset = player.running ? Math.sin(Date.now() / 100) * 4 : 0;
    
    const x = player.x;
    const y = player.y + bounceOffset;
    
    const colorData = ponyColors.find(c => c.color === player.color) || ponyColors[0];
    const bodyColor = colorData.color;
    const darkColor = colorData.dark;
    const lightColor = colorData.light;
    
    // Use the player's selected animal
    const animalType = player.animal || 'pony';
    
    // Draw different animals based on selection
    if (animalType === 'pony') {
      drawPony(ctx, x, y, bodyColor, darkColor, lightColor, animFrame, player);
    } else if (animalType === 'gorilla') {
      drawGorilla(ctx, x, y, bodyColor, darkColor, lightColor, animFrame, player);
    } else if (animalType === 'camel') {
      drawCamel(ctx, x, y, bodyColor, darkColor, lightColor, animFrame, player);
    } else if (animalType === 'duck') {
      drawDuck(ctx, x, y, bodyColor, darkColor, lightColor, animFrame, player);
    } else if (animalType === 'person') {
      drawPerson(ctx, x, y, bodyColor, darkColor, lightColor, animFrame, player);
    } else if (animalType === 'pepe') {
      drawPepe(ctx, x, y, bodyColor, darkColor, lightColor, animFrame, player);
    } else if (animalType === 'cat') {
      drawCat(ctx, x, y, bodyColor, darkColor, lightColor, animFrame, player);
    }

    // Speed lines when running
    if (player.running && !player.finishTime) {
      ctx.strokeStyle = player.color;
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(x - 20 - i*5, y - 6 + i*2);
        ctx.lineTo(x - 26 - i*5, y - 6 + i*2);
        ctx.stroke();
      }
    }
    
    ctx.globalAlpha = 1.0;
  };

  const drawPony = (ctx, x, y, bodyColor, darkColor, lightColor, animFrame, player) => {
    // Body
    ctx.fillStyle = bodyColor;
    ctx.fillRect(x - 10, y - 6, 16, 10);
    ctx.fillStyle = lightColor;
    ctx.fillRect(x - 8, y + 1, 12, 2);
    
    // Saddle on back - leather brown
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(x - 6, y - 8, 10, 3);
    // Saddle detail
    ctx.fillStyle = '#654321';
    ctx.fillRect(x - 5, y - 7, 8, 1);
    // Stirrup straps
    ctx.fillStyle = '#654321';
    ctx.fillRect(x - 4, y - 5, 1, 3);
    ctx.fillRect(x + 2, y - 5, 1, 3);
    // Saddle blanket edge
    ctx.fillStyle = '#DC143C'; // Red blanket showing
    ctx.fillRect(x - 7, y - 6, 1, 2);
    ctx.fillRect(x + 4, y - 6, 1, 2);
    
    // Head - 25% LONGER (10px long instead of 8px)
    ctx.fillStyle = bodyColor;
    ctx.fillRect(x + 6, y - 10, 10, 8); // Made 2px longer
    
    // Snout extends forward
    ctx.fillStyle = bodyColor;
    ctx.fillRect(x + 14, y - 8, 2, 4);
    
    // Mane - flowing down neck (multiple strands)
    const maneWave = Math.sin(Date.now() / 150) * 1;
    ctx.fillStyle = darkColor;
    // Top of mane on head
    ctx.fillRect(x + 7, y - 16, 6, 4);
    ctx.fillRect(x + 8, y - 17, 4, 1);
    // Mane flowing down neck
    ctx.fillRect(x + 6, y - 12, 3, 8);
    ctx.fillRect(x + 4, y - 10 + maneWave, 2, 6);
    ctx.fillRect(x + 3, y - 8 + maneWave, 2, 4);
    
    // Forelock (mane between ears)
    ctx.fillRect(x + 9, y - 14, 3, 4);
    
    // Ears - pointy pony ears
    ctx.fillStyle = bodyColor;
    ctx.fillRect(x + 8, y - 13, 2, 3);
    ctx.fillRect(x + 12, y - 13, 2, 3);
    ctx.fillStyle = lightColor;
    ctx.fillRect(x + 8, y - 12, 2, 2);
    ctx.fillRect(x + 12, y - 12, 2, 2);
    
    // Eye - on longer head
    ctx.fillStyle = '#FFF';
    ctx.fillRect(x + 10, y - 8, 3, 3);
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 11, y - 7, 2, 2);
    
    // Nostril - on extended snout
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 14, y - 6, 1, 1);
    
    // Tail - long flowing ponytail!
    const tailWave = Math.sin(Date.now() / 150) * 3;
    const tailSwish = player.running ? Math.sin(Date.now() / 100) * 4 : tailWave;
    ctx.fillStyle = darkColor;
    // Tail base
    ctx.fillRect(x - 12, y - 4, 3, 6);
    // Tail flowing down
    ctx.fillRect(x - 15, y - 2 + tailSwish, 3, 8);
    ctx.fillRect(x - 17, y + tailSwish, 3, 7);
    ctx.fillRect(x - 18, y + 2 + tailSwish, 2, 6);
    // Tail tip (strands)
    ctx.fillRect(x - 19, y + 4 + tailSwish, 2, 4);
    ctx.fillRect(x - 16, y + 6 + tailSwish, 2, 3);
    
    // Legs with hooves
    ctx.fillStyle = bodyColor;
    if (animFrame === 0) {
      ctx.fillRect(x + 4, y + 4, 3, 6);
      ctx.fillRect(x - 1, y + 6, 3, 4);
      ctx.fillRect(x - 6, y + 6, 3, 4);
      ctx.fillRect(x - 11, y + 4, 3, 6);
    } else if (animFrame === 1) {
      ctx.fillRect(x + 2, y + 7, 3, 3);
      ctx.fillRect(x - 3, y + 7, 3, 3);
      ctx.fillRect(x - 6, y + 4, 3, 6);
      ctx.fillRect(x - 11, y + 5, 3, 5);
    } else if (animFrame === 2) {
      ctx.fillRect(x + 1, y + 6, 3, 4);
      ctx.fillRect(x - 4, y + 6, 3, 4);
      ctx.fillRect(x - 9, y + 6, 3, 4);
      ctx.fillRect(x - 14, y + 6, 3, 4);
    } else {
      ctx.fillRect(x + 4, y + 5, 3, 5);
      ctx.fillRect(x - 1, y + 4, 3, 6);
      ctx.fillRect(x - 8, y + 7, 3, 3);
      ctx.fillRect(x - 13, y + 7, 3, 3);
    }
    
    // Hooves - black
    ctx.fillStyle = '#000';
    if (animFrame === 0) {
      ctx.fillRect(x + 4, y + 9, 3, 2);
      ctx.fillRect(x - 1, y + 9, 3, 2);
      ctx.fillRect(x - 6, y + 9, 3, 2);
      ctx.fillRect(x - 11, y + 9, 3, 2);
    } else if (animFrame === 1) {
      ctx.fillRect(x + 2, y + 9, 3, 2);
      ctx.fillRect(x - 3, y + 9, 3, 2);
      ctx.fillRect(x - 6, y + 9, 3, 2);
      ctx.fillRect(x - 11, y + 9, 3, 2);
    } else if (animFrame === 2) {
      ctx.fillRect(x + 1, y + 9, 3, 2);
      ctx.fillRect(x - 4, y + 9, 3, 2);
      ctx.fillRect(x - 9, y + 9, 3, 2);
      ctx.fillRect(x - 14, y + 9, 3, 2);
    } else {
      ctx.fillRect(x + 4, y + 9, 3, 2);
      ctx.fillRect(x - 1, y + 9, 3, 2);
      ctx.fillRect(x - 8, y + 9, 3, 2);
      ctx.fillRect(x - 13, y + 9, 3, 2);
    }
  };

  const drawGorilla = (ctx, x, y, bodyColor, darkColor, lightColor, animFrame, player) => {
    // Gorilla is MASSIVE and walks hunched
    const hunchOffset = 4;
    
    // Body - HUGE muscular gorilla body
    ctx.fillStyle = '#2C2C2C'; // Dark gorilla fur
    ctx.fillRect(x - 14, y - 6 + hunchOffset, 22, 16);
    ctx.fillRect(x - 12, y - 8 + hunchOffset, 18, 2); // Shoulders
    
    // Chest - gorilla chest patch (lighter/silver back)
    ctx.fillStyle = '#505050';
    ctx.fillRect(x - 8, y - 2 + hunchOffset, 12, 10);
    ctx.fillRect(x - 6, y + hunchOffset, 8, 6);
    
    // Head - BIG gorilla head
    ctx.fillStyle = '#2C2C2C';
    ctx.fillRect(x + 2, y - 16, 14, 14);
    ctx.fillRect(x + 4, y - 17, 10, 1); // Top of head
    
    // Forehead ridge - characteristic gorilla feature
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(x + 4, y - 14, 10, 3);
    
    // Face - lighter brown/gray
    ctx.fillStyle = '#404040';
    ctx.fillRect(x + 6, y - 12, 8, 10);
    
    // Nose - big flat gorilla nose
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(x + 8, y - 7, 6, 4);
    // Nostrils
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 9, y - 6, 2, 2);
    ctx.fillRect(x + 12, y - 6, 2, 2);
    
    // Eyes - deep set gorilla eyes
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 7, y - 11, 3, 3);
    ctx.fillRect(x + 12, y - 11, 3, 3);
    // Eye shine
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x + 8, y - 10, 1, 1);
    ctx.fillRect(x + 13, y - 10, 1, 1);
    
    // Mouth
    ctx.fillStyle = '#1a1a1a';
    if (player.running && animFrame % 2 === 0) {
      // Open mouth showing teeth
      ctx.fillRect(x + 8, y - 3, 6, 3);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x + 8, y - 3, 2, 1);
      ctx.fillRect(x + 12, y - 3, 2, 1);
    } else {
      ctx.fillRect(x + 9, y - 3, 4, 2);
    }
    
    // Ears
    ctx.fillStyle = '#2C2C2C';
    ctx.fillRect(x + 4, y - 13, 2, 3);
    ctx.fillRect(x + 16, y - 13, 2, 3);
    ctx.fillStyle = '#404040';
    ctx.fillRect(x + 5, y - 12, 1, 2);
    ctx.fillRect(x + 16, y - 12, 1, 2);
    
    // Gorilla walks on KNUCKLES - huge long arms
    ctx.fillStyle = '#2C2C2C';
    if (animFrame === 0) {
      // Left arm forward, knuckles on ground
      ctx.fillRect(x - 16, y - 4 + hunchOffset, 6, 10);
      ctx.fillRect(x - 18, y + 5 + hunchOffset, 4, 6);
      // Knuckles touching ground
      ctx.fillStyle = '#404040';
      ctx.fillRect(x - 18, y + 10 + hunchOffset, 5, 2);
      
      // Right arm back
      ctx.fillStyle = '#2C2C2C';
      ctx.fillRect(x + 10, y - 2 + hunchOffset, 6, 8);
      ctx.fillRect(x + 12, y + 5 + hunchOffset, 4, 6);
      ctx.fillStyle = '#404040';
      ctx.fillRect(x + 12, y + 10 + hunchOffset, 5, 2);
    } else if (animFrame === 1) {
      // Both arms transitioning
      ctx.fillRect(x - 16, y - 3 + hunchOffset, 6, 9);
      ctx.fillRect(x - 18, y + 5 + hunchOffset, 4, 6);
      ctx.fillStyle = '#404040';
      ctx.fillRect(x - 18, y + 10 + hunchOffset, 5, 2);
      
      ctx.fillStyle = '#2C2C2C';
      ctx.fillRect(x + 10, y - 3 + hunchOffset, 6, 9);
      ctx.fillRect(x + 12, y + 5 + hunchOffset, 4, 6);
      ctx.fillStyle = '#404040';
      ctx.fillRect(x + 12, y + 10 + hunchOffset, 5, 2);
    } else if (animFrame === 2) {
      // Right arm forward
      ctx.fillRect(x + 10, y - 4 + hunchOffset, 6, 10);
      ctx.fillRect(x + 12, y + 5 + hunchOffset, 4, 6);
      ctx.fillStyle = '#404040';
      ctx.fillRect(x + 12, y + 10 + hunchOffset, 5, 2);
      
      // Left arm back
      ctx.fillStyle = '#2C2C2C';
      ctx.fillRect(x - 16, y - 2 + hunchOffset, 6, 8);
      ctx.fillRect(x - 18, y + 5 + hunchOffset, 4, 6);
      ctx.fillStyle = '#404040';
      ctx.fillRect(x - 18, y + 10 + hunchOffset, 5, 2);
    } else {
      // Transitioning
      ctx.fillRect(x - 16, y - 3 + hunchOffset, 6, 9);
      ctx.fillRect(x - 18, y + 5 + hunchOffset, 4, 6);
      ctx.fillStyle = '#404040';
      ctx.fillRect(x - 18, y + 10 + hunchOffset, 5, 2);
      
      ctx.fillStyle = '#2C2C2C';
      ctx.fillRect(x + 10, y - 3 + hunchOffset, 6, 9);
      ctx.fillRect(x + 12, y + 5 + hunchOffset, 4, 6);
      ctx.fillStyle = '#404040';
      ctx.fillRect(x + 12, y + 10 + hunchOffset, 5, 2);
    }
    
    // Legs - powerful but short relative to arms
    ctx.fillStyle = '#2C2C2C';
    if (animFrame === 0 || animFrame === 2) {
      ctx.fillRect(x - 8, y + 8 + hunchOffset, 5, 5);
      ctx.fillRect(x + 2, y + 10 + hunchOffset, 5, 3);
    } else {
      ctx.fillRect(x - 8, y + 10 + hunchOffset, 5, 3);
      ctx.fillRect(x + 2, y + 8 + hunchOffset, 5, 5);
    }
    
    // Feet
    ctx.fillStyle = '#404040';
    ctx.fillRect(x - 8, y + 12 + hunchOffset, 5, 2);
    ctx.fillRect(x + 2, y + 12 + hunchOffset, 5, 2);
  };

  const drawCamel = (ctx, x, y, bodyColor, darkColor, lightColor, animFrame, player) => {
    // Camel sways side to side when walking
    const sway = animFrame % 2 === 0 ? 2 : -2;
    
    // Body
    ctx.fillStyle = bodyColor;
    ctx.fillRect(x - 12 + sway, y - 4, 18, 8);
    
    // Humps - SAME COLOR AS BODY (not dark color)
    const humpBob = animFrame % 2 === 0 ? -1 : 1;
    ctx.fillStyle = bodyColor; // Changed from darkColor to bodyColor
    ctx.fillRect(x - 8 + sway, y - 10 + humpBob, 6, 6);
    ctx.fillRect(x + sway, y - 8 + humpBob, 5, 4);
    
    // Long neck - sways with body
    const neckSway = player.running ? sway : sway / 2;
    ctx.fillStyle = bodyColor;
    ctx.fillRect(x + 6 + neckSway, y - 12, 4, 10);
    
    // Head - nods when running
    const headNod = player.running && animFrame % 2 === 0 ? -1 : 0;
    ctx.fillStyle = bodyColor;
    ctx.fillRect(x + 6 + neckSway, y - 14 + headNod, 6, 4);
    
    // Eye
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 9 + neckSway, y - 13 + headNod, 2, 2);
    
    // Nostrils - can close in sandstorm!
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 7 + neckSway, y - 11 + headNod, 1, 1);
    
    // Tail - swishes to keep flies away
    const tailSwish = player.running ? 
      Math.sin(Date.now() / 80) * 4 : 
      Math.sin(Date.now() / 150) * 2;
    ctx.fillStyle = darkColor;
    ctx.fillRect(x - 14 + sway, y + tailSwish, 2, 6);
    ctx.fillRect(x - 15 + sway, y + 3 + tailSwish, 2, 4);
    
    // Legs - long strides, desert animal gait
    ctx.fillStyle = bodyColor;
    if (animFrame === 0) {
      // Front right and back left forward
      ctx.fillRect(x + 4 + sway, y + 4, 3, 8);
      ctx.fillRect(x - 2 + sway, y + 6, 3, 6);
      ctx.fillRect(x - 8 + sway, y + 6, 3, 6);
      ctx.fillRect(x - 14 + sway, y + 4, 3, 8);
    } else if (animFrame === 1) {
      // Transition - all legs passing
      ctx.fillRect(x + 4 + sway, y + 5, 3, 7);
      ctx.fillRect(x - 2 + sway, y + 5, 3, 7);
      ctx.fillRect(x - 8 + sway, y + 5, 3, 7);
      ctx.fillRect(x - 14 + sway, y + 5, 3, 7);
    } else if (animFrame === 2) {
      // Front left and back right forward
      ctx.fillRect(x + 4 + sway, y + 6, 3, 6);
      ctx.fillRect(x - 2 + sway, y + 4, 3, 8);
      ctx.fillRect(x - 8 + sway, y + 4, 3, 8);
      ctx.fillRect(x - 14 + sway, y + 6, 3, 6);
    } else {
      // Transition
      ctx.fillRect(x + 4 + sway, y + 5, 3, 7);
      ctx.fillRect(x - 2 + sway, y + 5, 3, 7);
      ctx.fillRect(x - 8 + sway, y + 5, 3, 7);
      ctx.fillRect(x - 14 + sway, y + 5, 3, 7);
    }
    
    // Hooves
    ctx.fillStyle = '#654321';
    if (animFrame === 0) {
      ctx.fillRect(x + 4 + sway, y + 11, 3, 1);
      ctx.fillRect(x - 14 + sway, y + 11, 3, 1);
    } else if (animFrame === 2) {
      ctx.fillRect(x - 2 + sway, y + 11, 3, 1);
      ctx.fillRect(x - 8 + sway, y + 11, 3, 1);
    }
  };

  const drawDuck = (ctx, x, y, bodyColor, darkColor, lightColor, animFrame, player) => {
    // Duck waddles - add side-to-side movement
    const waddle = animFrame % 2 === 0 ? 3 : -3;
    
    // Body - round and plump duck body
    ctx.fillStyle = bodyColor;
    ctx.fillRect(x - 10 + waddle, y - 2, 14, 10);
    ctx.fillRect(x - 8 + waddle, y - 4, 10, 2); // Top of body rounder
    ctx.fillRect(x - 6 + waddle, y - 5, 6, 1); // Even rounder top
    
    // Belly/chest - white
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x - 6 + waddle, y + 1, 8, 6);
    
    // Wing - overlays body
    ctx.fillStyle = darkColor;
    const wingFlap = player.running ? (animFrame % 2 === 0 ? -1 : 1) : 0;
    ctx.fillRect(x - 7 + waddle, y - 1 + wingFlap, 10, 5);
    ctx.fillRect(x - 5 + waddle, y + 3 + wingFlap, 8, 2); // Wing detail
    
    // Neck - connects body to head
    ctx.fillStyle = bodyColor;
    ctx.fillRect(x + 4 + waddle, y - 6, 4, 4);
    
    // Head - duck head shape
    const headBob = animFrame % 2 === 0 ? -1 : 1;
    ctx.fillStyle = bodyColor;
    ctx.fillRect(x + 3 + waddle, y - 10 + headBob, 8, 6);
    ctx.fillRect(x + 5 + waddle, y - 11 + headBob, 4, 1); // Top of head rounder
    
    // Bill - ORANGE duck bill (most important duck feature!)
    ctx.fillStyle = '#FF9900';
    // Upper bill
    ctx.fillRect(x + 11 + waddle, y - 8 + headBob, 5, 2);
    ctx.fillRect(x + 13 + waddle, y - 9 + headBob, 3, 1); // Bill tip
    // Lower bill
    if (player.running && animFrame % 2 === 0) {
      ctx.fillRect(x + 11 + waddle, y - 5 + headBob, 5, 2); // Open mouth
    } else {
      ctx.fillRect(x + 11 + waddle, y - 6 + headBob, 5, 1); // Closed
    }
    // Bill detail line
    ctx.fillStyle = '#CC7700';
    ctx.fillRect(x + 11 + waddle, y - 7 + headBob, 4, 1);
    
    // Eye - round duck eye
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 7 + waddle, y - 9 + headBob, 3, 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x + 8 + waddle, y - 8 + headBob, 1, 1); // Eye shine
    
    // Legs - ORANGE webbed feet (short duck legs)
    ctx.fillStyle = '#FF9900';
    if (animFrame === 0) {
      // Left leg forward
      ctx.fillRect(x - 4 + waddle, y + 8, 3, 3);
      // Left webbed foot
      ctx.fillRect(x - 6 + waddle, y + 10, 7, 2);
      ctx.fillRect(x - 5 + waddle, y + 11, 5, 1);
      
      // Right leg back
      ctx.fillRect(x + 3 + waddle, y + 6, 3, 5);
      // Right webbed foot
      ctx.fillRect(x + 1 + waddle, y + 10, 7, 2);
      ctx.fillRect(x + 2 + waddle, y + 11, 5, 1);
    } else if (animFrame === 1) {
      // Both legs middle
      ctx.fillRect(x - 4 + waddle, y + 7, 3, 4);
      ctx.fillRect(x - 6 + waddle, y + 10, 7, 2);
      
      ctx.fillRect(x + 3 + waddle, y + 7, 3, 4);
      ctx.fillRect(x + 1 + waddle, y + 10, 7, 2);
    } else if (animFrame === 2) {
      // Right leg forward
      ctx.fillRect(x + 3 + waddle, y + 8, 3, 3);
      // Right webbed foot
      ctx.fillRect(x + 1 + waddle, y + 10, 7, 2);
      ctx.fillRect(x + 2 + waddle, y + 11, 5, 1);
      
      // Left leg back
      ctx.fillRect(x - 4 + waddle, y + 6, 3, 5);
      // Left webbed foot
      ctx.fillRect(x - 6 + waddle, y + 10, 7, 2);
      ctx.fillRect(x - 5 + waddle, y + 11, 5, 1);
    } else {
      // Both legs middle
      ctx.fillRect(x - 4 + waddle, y + 7, 3, 4);
      ctx.fillRect(x - 6 + waddle, y + 10, 7, 2);
      
      ctx.fillRect(x + 3 + waddle, y + 7, 3, 4);
      ctx.fillRect(x + 1 + waddle, y + 10, 7, 2);
    }
    
    // Tail feathers - stick up when running
    const tailWag = player.running ? 
      (animFrame % 2 === 0 ? -3 : 3) : 
      Math.sin(Date.now() / 150) * 2;
    ctx.fillStyle = darkColor;
    ctx.fillRect(x - 12 + waddle, y - 2 + tailWag, 3, 5);
    ctx.fillRect(x - 14 + waddle, y + tailWag, 2, 4);
    if (player.running) {
      ctx.fillRect(x - 11 + waddle, y - 3 + tailWag, 2, 3); // Extra tail feather when running
    }
  };

  const drawPerson = (ctx, x, y, bodyColor, darkColor, lightColor, animFrame, player) => {
    // Running lean - body tilts forward when running
    const leanForward = player.running ? 1 : 0;
    
    // Head - skin tone
    ctx.fillStyle = '#FFDBAC';
    ctx.fillRect(x + 2 + leanForward, y - 16, 8, 8);
    
    // Hair
    ctx.fillStyle = darkColor;
    ctx.fillRect(x + 2 + leanForward, y - 18, 8, 3);
    
    // Eyes
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 3 + leanForward, y - 14, 2, 2);
    ctx.fillRect(x + 7 + leanForward, y - 14, 2, 2);
    
    // Mouth - open when running
    if (player.running) {
      ctx.fillStyle = '#000';
      ctx.fillRect(x + 4 + leanForward, y - 11, 4, 2);
    } else {
      ctx.fillStyle = '#000';
      ctx.fillRect(x + 4 + leanForward, y - 11, 4, 1);
    }
    
    // Body - shirt
    ctx.fillStyle = bodyColor;
    ctx.fillRect(x - 2 + leanForward, y - 8, 12, 10);
    
    // Arms - pump vigorously when running
    ctx.fillStyle = bodyColor;
    if (player.running) {
      if (animFrame === 0) {
        // Left arm forward high
        ctx.fillRect(x - 5 + leanForward, y - 10, 4, 8);
        // Right arm back
        ctx.fillRect(x + 9 + leanForward, y - 2, 4, 8);
      } else if (animFrame === 1) {
        // Arms transitioning
        ctx.fillRect(x - 5 + leanForward, y - 6, 4, 8);
        ctx.fillRect(x + 9 + leanForward, y - 6, 4, 8);
      } else if (animFrame === 2) {
        // Right arm forward high
        ctx.fillRect(x - 5 + leanForward, y - 2, 4, 8);
        // Left arm back
        ctx.fillRect(x + 9 + leanForward, y - 10, 4, 8);
      } else {
        // Arms transitioning
        ctx.fillRect(x - 5 + leanForward, y - 6, 4, 8);
        ctx.fillRect(x + 9 + leanForward, y - 6, 4, 8);
      }
    } else {
      // Walking - gentle arm swing
      if (animFrame % 2 === 0) {
        ctx.fillRect(x - 5, y - 6, 4, 8);
        ctx.fillRect(x + 9, y - 4, 4, 6);
      } else {
        ctx.fillRect(x - 5, y - 4, 4, 6);
        ctx.fillRect(x + 9, y - 6, 4, 8);
      }
    }
    
    // Hands - skin tone
    ctx.fillStyle = '#FFDBAC';
    if (player.running) {
      if (animFrame === 0) {
        ctx.fillRect(x - 5 + leanForward, y - 3, 4, 3);
        ctx.fillRect(x + 9 + leanForward, y + 5, 4, 3);
      } else if (animFrame === 2) {
        ctx.fillRect(x - 5 + leanForward, y + 5, 4, 3);
        ctx.fillRect(x + 9 + leanForward, y - 3, 4, 3);
      } else {
        ctx.fillRect(x - 5 + leanForward, y + 1, 4, 3);
        ctx.fillRect(x + 9 + leanForward, y + 1, 4, 3);
      }
    }
    
    // Legs - pants (darker) - high knee lift when running
    ctx.fillStyle = darkColor;
    if (player.running) {
      if (animFrame === 0) {
        // Left leg forward, knee high
        ctx.fillRect(x - 2 + leanForward, y, 5, 4);
        ctx.fillRect(x - 2 + leanForward, y + 3, 5, 6);
        // Right leg back, extended
        ctx.fillRect(x + 5 + leanForward, y + 4, 5, 6);
      } else if (animFrame === 1) {
        // Both legs down
        ctx.fillRect(x - 2 + leanForward, y + 2, 5, 8);
        ctx.fillRect(x + 5 + leanForward, y + 2, 5, 8);
      } else if (animFrame === 2) {
        // Right leg forward, knee high
        ctx.fillRect(x + 5 + leanForward, y, 5, 4);
        ctx.fillRect(x + 5 + leanForward, y + 3, 5, 6);
        // Left leg back, extended
        ctx.fillRect(x - 2 + leanForward, y + 4, 5, 6);
      } else {
        // Both legs down
        ctx.fillRect(x - 2 + leanForward, y + 2, 5, 8);
        ctx.fillRect(x + 5 + leanForward, y + 2, 5, 8);
      }
    } else {
      // Walking
      if (animFrame === 0) {
        ctx.fillRect(x - 2, y + 2, 5, 8);
        ctx.fillRect(x + 5, y + 4, 5, 6);
      } else if (animFrame === 1) {
        ctx.fillRect(x - 2, y + 4, 5, 6);
        ctx.fillRect(x + 5, y + 2, 5, 8);
      } else if (animFrame === 2) {
        ctx.fillRect(x - 2, y + 3, 5, 7);
        ctx.fillRect(x + 5, y + 3, 5, 7);
      } else {
        ctx.fillRect(x - 2, y + 2, 5, 8);
        ctx.fillRect(x + 5, y + 4, 5, 6);
      }
    }
    
    // Shoes - black
    ctx.fillStyle = '#000';
    ctx.fillRect(x - 2 + leanForward, y + 9, 5, 2);
    ctx.fillRect(x + 5 + leanForward, y + 9, 5, 2);
  };

  const drawPepe = (ctx, x, y, bodyColor, darkColor, lightColor, animFrame, player) => {
    // Pepe hops - vertical bounce when moving
    const hopHeight = player.running ? 
      (animFrame === 0 || animFrame === 2 ? -4 : 2) : 
      (animFrame === 0 || animFrame === 2 ? -2 : 1);
    const bodyY = y + hopHeight;
    
    // Body - frog style, squashes when landing
    const bodySquash = (animFrame === 1 || animFrame === 3) ? 2 : 0;
    ctx.fillStyle = '#77DD77'; // Light green frog body
    ctx.fillRect(x - 8, bodyY - 4 + bodySquash, 14, 10 - bodySquash);
    ctx.fillRect(x - 10, bodyY - 2 + bodySquash, 2, 6 - bodySquash); // Side bulge
    ctx.fillRect(x + 6, bodyY - 2 + bodySquash, 2, 6 - bodySquash); // Side bulge
    
    // Belly - lighter green/yellow
    ctx.fillStyle = '#DDFFAA';
    ctx.fillRect(x - 4, bodyY + bodySquash, 8, 5 - bodySquash);
    
    // Head - WIDER and 25% LONGER (15 tall instead of 12, 20 wide instead of 16)
    ctx.fillStyle = '#77DD77';
    ctx.fillRect(x - 2, bodyY - 17, 20, 15);
    ctx.fillRect(x - 5, bodyY - 15, 2, 10); // Left side wider
    ctx.fillRect(x + 18, bodyY - 15, 2, 10); // Right side wider
    ctx.fillRect(x, bodyY - 18, 15, 1); // Top of head
    
    // Eyes - BIG bulging frog eyes on TOP of head - 25% BIGGER (7 tall instead of 6, 6 wide instead of 5)
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x + 1, bodyY - 20, 6, 8); // Left eye bulge - BIGGER
    ctx.fillRect(x + 11, bodyY - 20, 6, 8); // Right eye bulge - BIGGER
    ctx.fillRect(x + 2, bodyY - 21, 4, 1); // Eye top - wider
    ctx.fillRect(x + 12, bodyY - 21, 4, 1); // Eye top - wider
    
    // Pupils - look forward when running, down when sad - BIGGER
    ctx.fillStyle = '#000';
    if (player.running) {
      // Determined look - bigger pupils
      ctx.fillRect(x + 3, bodyY - 17, 3, 4);
      ctx.fillRect(x + 13, bodyY - 17, 3, 4);
      // Eyebrows - angry/determined
      ctx.fillStyle = '#559955';
      ctx.fillRect(x + 1, bodyY - 21, 6, 2);
      ctx.fillRect(x + 11, bodyY - 21, 6, 2);
    } else {
      // Sad Pepe eyes - bigger
      ctx.fillRect(x + 2, bodyY - 15, 4, 4);
      ctx.fillRect(x + 12, bodyY - 15, 4, 4);
      // Sad eyebrows
      ctx.fillStyle = '#559955';
      ctx.fillRect(x + 1, bodyY - 19, 2, 1);
      ctx.fillRect(x + 3, bodyY - 20, 3, 1);
      ctx.fillRect(x + 11, bodyY - 20, 3, 1);
      ctx.fillRect(x + 14, bodyY - 19, 2, 1);
    }
    
    // Mouth - BIG frog mouth (classic Pepe feature) - positioned lower on longer face
    ctx.fillStyle = '#559955'; // Darker green
    if (player.running) {
      // Open mouth
      ctx.fillRect(x + 4, bodyY - 10, 10, 1);
      ctx.fillRect(x + 3, bodyY - 9, 12, 4);
      ctx.fillRect(x + 5, bodyY - 5, 8, 1);
      // Mouth interior
      ctx.fillStyle = '#000';
      ctx.fillRect(x + 5, bodyY - 8, 8, 3);
    } else {
      // Sad frown
      ctx.fillRect(x + 5, bodyY - 9, 2, 1);
      ctx.fillRect(x + 4, bodyY - 8, 10, 2);
      ctx.fillRect(x + 5, bodyY - 6, 8, 1);
    }
    
    // Nostrils - small dots
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 6, bodyY - 11, 2, 1);
    ctx.fillRect(x + 11, bodyY - 11, 2, 1);
    
    // Front legs - frog arms
    ctx.fillStyle = '#77DD77';
    if (animFrame === 0 || animFrame === 2) {
      // In air - legs tucked
      ctx.fillRect(x - 6, bodyY + 4, 4, 4);
      ctx.fillRect(x + 8, bodyY + 4, 4, 4);
      // Webbed hands
      ctx.fillRect(x - 7, bodyY + 7, 6, 2);
      ctx.fillRect(x + 8, bodyY + 7, 6, 2);
    } else {
      // Landing - legs extended
      ctx.fillRect(x - 6, bodyY + 5, 4, 5);
      ctx.fillRect(x + 8, bodyY + 5, 4, 5);
      // Webbed hands touching ground
      ctx.fillRect(x - 8, bodyY + 9, 8, 2);
      ctx.fillRect(x + 8, bodyY + 9, 8, 2);
    }
    
    // Back legs - POWERFUL frog legs
    ctx.fillStyle = '#77DD77';
    if (animFrame === 0 || animFrame === 2) {
      // Jumping - legs bent and coiled
      ctx.fillRect(x - 12, bodyY, 6, 6);
      ctx.fillRect(x - 14, bodyY + 4, 4, 4);
      // Big webbed feet
      ctx.fillRect(x - 16, bodyY + 7, 8, 2);
    } else {
      // Landing - legs pushing/extended
      ctx.fillRect(x - 12, bodyY + 3, 6, 7);
      ctx.fillRect(x - 14, bodyY + 7, 4, 3);
      // Webbed feet on ground
      ctx.fillRect(x - 16, bodyY + 9, 10, 2);
    }
    
    // Spots - frog texture
    ctx.fillStyle = '#559955';
    ctx.fillRect(x - 6, bodyY - 2, 2, 2);
    ctx.fillRect(x + 2, bodyY, 2, 2);
    ctx.fillRect(x - 2, bodyY + 2, 2, 2);
  };

  const drawCat = (ctx, x, y, bodyColor, darkColor, lightColor, animFrame, player) => {
    // Cat prowls low - body position changes
    const prowlHeight = player.running ? -2 : 0;
    const bodyY = y + prowlHeight;
    
    // Body - sleek and low
    ctx.fillStyle = bodyColor;
    ctx.fillRect(x - 10, bodyY - 4, 14, 8);
    
    // Head - moves forward when running
    const headForward = player.running ? 2 : 0;
    ctx.fillStyle = bodyColor;
    ctx.fillRect(x + 4 + headForward, bodyY - 10, 8, 8);
    
    // Ears - pointy, BIGGER (25% larger), twitch when running
    const earTwitch = player.running && animFrame % 2 === 0 ? 1 : 0;
    ctx.fillStyle = bodyColor;
    // Made ears taller (4 instead of 3) and wider (3 instead of 2)
    ctx.fillRect(x + 5 + headForward, bodyY - 14 + earTwitch, 3, 4);
    ctx.fillRect(x + 10 + headForward, bodyY - 14 + earTwitch, 3, 4);
    
    // Ear insides - also bigger
    ctx.fillStyle = lightColor;
    ctx.fillRect(x + 5 + headForward, bodyY - 13 + earTwitch, 3, 3);
    ctx.fillRect(x + 10 + headForward, bodyY - 13 + earTwitch, 3, 3);
    
    // Eyes - cat eyes, blink occasionally
    const blink = !player.running && animFrame === 3;
    ctx.fillStyle = '#00FF00';
    if (!blink) {
      ctx.fillRect(x + 6 + headForward, bodyY - 8, 2, 3);
      ctx.fillRect(x + 10 + headForward, bodyY - 8, 2, 3);
      ctx.fillStyle = '#000';
      ctx.fillRect(x + 7 + headForward, bodyY - 7, 1, 2); // Slit pupils
      ctx.fillRect(x + 11 + headForward, bodyY - 7, 1, 2);
    } else {
      ctx.fillStyle = bodyColor;
      ctx.fillRect(x + 6 + headForward, bodyY - 7, 2, 1);
      ctx.fillRect(x + 10 + headForward, bodyY - 7, 2, 1);
    }
    
    // Nose
    ctx.fillStyle = '#FF69B4';
    ctx.fillRect(x + 8 + headForward, bodyY - 5, 2, 1);
    
    // Whiskers - move slightly
    const whiskerMove = Math.sin(Date.now() / 300) * 1;
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 2 + headForward + whiskerMove, bodyY - 6, 3, 1);
    ctx.fillRect(x + 12 + headForward - whiskerMove, bodyY - 6, 3, 1);
    
    // Tail - swishes when running, curls when walking
    const tailSwish = player.running ? Math.sin(Date.now() / 100) * 5 : Math.sin(Date.now() / 200) * 3;
    ctx.fillStyle = darkColor;
    if (player.running) {
      // Straight tail swishing
      ctx.fillRect(x - 12, bodyY - 2 + tailSwish, 3, 8);
      ctx.fillRect(x - 14, bodyY + 2 + tailSwish, 2, 4);
    } else {
      // Curled tail
      ctx.fillRect(x - 12, bodyY - 2 + tailSwish, 3, 6);
      ctx.fillRect(x - 14, bodyY + 1 + tailSwish, 3, 4);
      ctx.fillRect(x - 12, bodyY + 4 + tailSwish, 2, 2);
    }
    
    // Legs - graceful cat movement
    ctx.fillStyle = bodyColor;
    if (animFrame === 0) {
      // Front left forward, back right forward
      ctx.fillRect(x + 2, bodyY + 4, 3, 6);
      ctx.fillRect(x - 4, bodyY + 6, 3, 4);
      ctx.fillRect(x - 10, bodyY + 6, 3, 4);
    } else if (animFrame === 1) {
      // Transition - all legs mid-stride
      ctx.fillRect(x + 2, bodyY + 5, 3, 5);
      ctx.fillRect(x - 4, bodyY + 5, 3, 5);
      ctx.fillRect(x - 10, bodyY + 5, 3, 5);
    } else if (animFrame === 2) {
      // Front right forward, back left forward
      ctx.fillRect(x + 2, bodyY + 6, 3, 4);
      ctx.fillRect(x - 4, bodyY + 4, 3, 6);
      ctx.fillRect(x - 10, bodyY + 4, 3, 6);
    } else {
      // Transition
      ctx.fillRect(x + 2, bodyY + 5, 3, 5);
      ctx.fillRect(x - 4, bodyY + 5, 3, 5);
      ctx.fillRect(x - 10, bodyY + 5, 3, 5);
    }
    
    // Paws
    ctx.fillStyle = lightColor;
    ctx.fillRect(x + 2, bodyY + 9, 3, 1);
    ctx.fillRect(x - 4, bodyY + 9, 3, 1);
    ctx.fillRect(x - 10, bodyY + 9, 3, 1);
  };

  const draw = (ctx) => {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, 800, 600);
    drawMaze(ctx);
    drawPlayer(ctx, gameStateRef.current.player);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const gameLoop = () => {
      update();
      draw(ctx);
      animationFrameId = requestAnimationFrame(gameLoop);
    };

    gameLoop();

    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  const formatTime = (ms) => {
    const seconds = Math.floor(ms / 1000);
    const milliseconds = Math.floor((ms % 1000) / 10);
    return `${seconds}.${milliseconds.toString().padStart(2, '0')}s`;
  };

  const resetGame = () => {
    initializeGame();
    setShowColorPicker(true);
  };
  
  const startGame = () => {
    setShowColorPicker(false);
    initializeGame();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 p-2 sm:p-4">
      
      {showColorPicker && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-90 z-50 overflow-y-auto py-4 px-2">
          <div className="bg-gradient-to-br from-purple-900 to-blue-900 border-2 sm:border-4 border-yellow-400 rounded-lg p-4 sm:p-8 max-w-4xl w-full max-h-screen overflow-y-auto">
            <h2 className="text-2xl sm:text-4xl font-bold text-white text-center mb-4 sm:mb-6">🏁 PIXEL RACER 🏁</h2>
            
            <div className="mb-6 bg-black bg-opacity-50 p-4 rounded-lg text-center">
              {!walletAddress ? (
                <div>
                  <div className="text-white text-sm mb-3">
                    Connect your wallet to submit scores to the blockchain leaderboard
                  </div>
                  <button
                    onClick={connectWallet}
                    disabled={isConnecting}
                    className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-8 rounded-lg text-lg"
                  >
                    {isConnecting ? '⏳ Connecting...' : '🔗 Connect Wallet'}
                  </button>
                </div>
              ) : (
                <div className="text-white">
                  <div className="text-sm mb-1">✅ Wallet Connected</div>
                  <div className="font-mono text-sm bg-gray-800 p-2 rounded">{walletAddress}</div>
                  <div className="text-xs mt-2 opacity-75">Your times will be recorded on-chain</div>
                </div>
              )}
            </div>
            
            <div className="mb-6 bg-black bg-opacity-50 p-6 rounded-lg">
              <h3 className="text-2xl font-bold text-white text-center mb-4">⚡ Difficulty ⚡</h3>
              <div className="grid grid-cols-4 gap-4">
                {difficultyLevels.map((level) => (
                  <button
                    key={level.name}
                    onClick={() => setSelectedDifficulty(level.name)}
                    className={`p-4 rounded-lg border-4 transition transform hover:scale-105 ${
                      selectedDifficulty === level.name ? 'border-white scale-110' : 'border-gray-600'
                    }`}
                    style={{backgroundColor: level.color}}
                  >
                    <div className="text-4xl mb-2">{level.icon}</div>
                    <div className="text-white font-bold text-lg">{level.name}</div>
                  </button>
                ))}
              </div>
            </div>
            
            <div className="mb-6 bg-black bg-opacity-50 p-6 rounded-lg">
              <h3 className="text-2xl font-bold text-white text-center mb-4">🦁 Choose Your Racer 🦁</h3>
              <div className="grid grid-cols-4 gap-3">
                {animalTypes.map((animal) => (
                  <button
                    key={animal.id}
                    onClick={() => setSelectedAnimal(animal.id)}
                    className={`p-4 rounded-lg border-4 transition transform hover:scale-105 ${
                      selectedAnimal === animal.id ? 'border-white scale-110 bg-blue-600' : 'border-gray-600 bg-gray-700'
                    }`}
                  >
                    <div className="text-5xl mb-2">{animal.icon}</div>
                    <div className="text-white font-bold text-sm text-center">{animal.name}</div>
                  </button>
                ))}
              </div>
            </div>
            
            <div className="mb-6 bg-black bg-opacity-50 p-6 rounded-lg">
              <h3 className="text-2xl font-bold text-white text-center mb-4">🎨 Color</h3>
              <div className="grid grid-cols-4 gap-3">
                {ponyColors.map((colorData) => (
                  <button
                    key={colorData.name}
                    onClick={() => setPlayerColor(colorData.color)}
                    className={`p-3 rounded-lg border-4 transition ${
                      playerColor === colorData.color ? 'border-white' : 'border-gray-600'
                    }`}
                    style={{backgroundColor: colorData.color}}
                  >
                    <div className="text-white font-bold text-sm text-center">{colorData.name}</div>
                  </button>
                ))}
              </div>
            </div>
            
            <button
              onClick={startGame}
              className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-4 px-8 rounded-lg text-2xl"
            >
              🏁 START RACE! 🏁
            </button>
          </div>
        </div>
      )}
      
      <div className="flex gap-4 w-full max-w-6xl mb-4">
        <div className="flex-1 bg-black bg-opacity-60 p-4 rounded-lg">
          <h1 className="text-3xl font-bold text-white text-center mb-2">🏁 PIXEL MAZE RACE 🏁</h1>
          <p className="text-white text-center">Difficulty: <span className="font-bold text-yellow-400">{difficulty}</span></p>
          <div className="text-center p-3 rounded-lg mt-4" style={{backgroundColor: playerColor + '33'}}>
            <div className="font-bold text-lg" style={{color: playerColor}}>Your Time</div>
            <div className="text-white text-3xl font-mono">{formatTime(playerTime)}</div>
          </div>
        </div>
        
        <div className="w-80 bg-black bg-opacity-60 p-4 rounded-lg border-4 border-yellow-400">
          <h2 className="text-2xl font-bold text-yellow-400 text-center mb-3">🏆 TOP 7 🏆</h2>
          <div className="text-white text-xs text-center mb-3">{difficulty} Difficulty</div>
          {leaderboard.map((entry, index) => {
            // Get the animal icon
            const animal = animalTypes.find(a => a.id === entry.animal);
            const animalIcon = animal ? animal.icon : '🏇';
            
            return (
              <div
                key={index}
                className={`p-2 mb-2 rounded text-sm ${
                  index === 0 ? 'bg-yellow-600' :
                  index === 1 ? 'bg-gray-400' :
                  index === 2 ? 'bg-orange-600' :
                  'bg-gray-700'
                }`}
              >
                <div className="flex justify-between items-center text-white">
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-bold">#{index + 1}</span>
                    <span className="text-2xl">{animalIcon}</span>
                    <div>
                      <div className="font-mono text-xs">{entry.address.slice(0, 6)}...{entry.address.slice(-4)}</div>
                    </div>
                  </div>
                  <div className="font-mono font-bold">{formatTime(entry.time)}</div>
                </div>
              </div>
            );
          })}
          {leaderboard.length === 0 && (
            <div className="text-white text-center text-sm opacity-50 mt-4">
              No scores yet. Be the first!
            </div>
          )}
        </div>
      </div>

      <canvas 
        ref={canvasRef} 
        width={800} 
        height={600}
        className="border-4 border-white shadow-2xl max-w-full h-auto"
        style={{imageRendering: 'pixelated'}}
      />
      
      {/* MOBILE TOUCH CONTROLS */}
      {!gameOver && !showColorPicker && (
        <div className="mt-4 w-full max-w-md lg:hidden">
          <div className="bg-black bg-opacity-80 p-4 rounded-lg">
            <div className="text-white text-center text-sm mb-3">📱 Mobile Controls</div>
            <div className="grid grid-cols-3 gap-2 mb-3">
              <div></div>
              <button
                onTouchStart={() => { keysRef.current['w'] = true; keysRef.current['arrowup'] = true; if (!gameStarted && !gameOver) { setGameStarted(true); startTimeRef.current = Date.now(); } }}
                onTouchEnd={() => { keysRef.current['w'] = false; keysRef.current['arrowup'] = false; }}
                className="bg-blue-600 active:bg-blue-800 text-white font-bold py-6 rounded-lg text-2xl"
              >
                ▲
              </button>
              <div></div>
              <button
                onTouchStart={() => { keysRef.current['a'] = true; keysRef.current['arrowleft'] = true; }}
                onTouchEnd={() => { keysRef.current['a'] = false; keysRef.current['arrowleft'] = false; }}
                className="bg-blue-600 active:bg-blue-800 text-white font-bold py-6 rounded-lg text-2xl"
              >
                ◄
              </button>
              <button
                onTouchStart={() => { keysRef.current['s'] = true; keysRef.current['arrowdown'] = true; }}
                onTouchEnd={() => { keysRef.current['s'] = false; keysRef.current['arrowdown'] = false; }}
                className="bg-blue-600 active:bg-blue-800 text-white font-bold py-6 rounded-lg text-2xl"
              >
                ▼
              </button>
              <button
                onTouchStart={() => { keysRef.current['d'] = true; keysRef.current['arrowright'] = true; }}
                onTouchEnd={() => { keysRef.current['d'] = false; keysRef.current['arrowright'] = false; }}
                className="bg-blue-600 active:bg-blue-800 text-white font-bold py-6 rounded-lg text-2xl"
              >
                ►
              </button>
            </div>
            <button
              onTouchStart={() => { gameStateRef.current.player.running = true; }}
              onTouchEnd={() => { gameStateRef.current.player.running = false; }}
              className="w-full bg-red-600 active:bg-red-800 text-white font-bold py-4 rounded-lg text-xl"
            >
              🏃 RUN (HOLD)
            </button>
          </div>
        </div>
      )}
      
      {!gameStarted && !gameOver && !showColorPicker && (
        <div className="mt-4 text-white text-center bg-yellow-600 bg-opacity-80 p-3 rounded-lg animate-pulse text-sm sm:text-base max-w-md">
          <span className="hidden sm:inline">Press any movement key to start!</span>
          <span className="sm:hidden">Tap movement button to start!</span>
        </div>
      )}
        <div className="mt-4 w-full max-w-6xl">
          <div className={`p-4 rounded-lg text-center ${
            obstacleCount > 0 ? 'bg-red-600 animate-pulse' : 'bg-gray-700'
          }`}>
            <div className="text-white text-2xl font-bold">
              {obstacleCount > 0 ? `🚨 ${obstacleCount} OBSTACLES! 🚨` : '✅ Clear'}
            </div>
            <div className="text-white">Next in: {(nextObstacleIn / 1000).toFixed(1)}s</div>
          </div>
        </div>
      )}

      {gameOver && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-90 z-50">
          <div className="bg-black border-4 border-yellow-400 rounded-lg p-10 text-center">
            <div className="text-4xl text-white mb-4">
              {isTopScore ? '🎉 TOP 7! 🎉' : '🏁 FINISHED! 🏁'}
            </div>
            <div className="text-3xl mb-6" style={{color: playerColor}}>
              {formatTime(playerTime)}
            </div>
            {isTopScore && (
              <div className="text-xl text-yellow-400 mb-4 animate-pulse">
                ⭐ LEADERBOARD! ⭐
              </div>
            )}
            <button
              onClick={resetGame}
              className="bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-8 rounded text-xl mr-3"
            >
              New Race
            </button>
            <button
              onClick={() => {
                setGameOver(false);
                setShowColorPicker(false);
                initializeGame();
              }}
              className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-8 rounded text-xl"
            >
              Try Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}