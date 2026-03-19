import { useState } from 'react';

function Square({ value, onSquareClick }) {
  return (
    <button className="square" onClick={onSquareClick}>
      {value}
    </button>
  );
}

function Board({ xIsNext, squares, onPlay, size, playerX, playerO, currentMove }) {
  function handleClick(i) {
    if (calculateWinner(squares, size) || squares[i]) {
      return;
    }
    const nextSquares = squares.slice();
    if (xIsNext) {
      nextSquares[i] = 'X';
    } else {
      nextSquares[i] = 'O';
    }
    onPlay(nextSquares);
  }

  const winner = calculateWinner(squares, size);
  let status;
  if (winner) {
    status = 'Ganador: ' + (winner === 'X' ? playerX : playerO);
  } else if (currentMove === size * size) {
    status = '¡Es un empate!';
  } else {
    status = 'Turno de: ' + (xIsNext ? playerX : playerO);
  }

  const boardRows = [];
  for (let i = 0; i < size; i++) {
    const rowSquares = [];
    for (let j = 0; j < size; j++) {
      const index = i * size + j;
      rowSquares.push(
        <Square key={index} value={squares[index]} onSquareClick={() => handleClick(index)} />
      );
    }
    boardRows.push(
      <div key={i} className="board-row">
        {rowSquares}
      </div>
    );
  }

  return (
    <>
      <div className="status">{status}</div>
      <div className="turn-counter" style={{ marginBottom: '10px', fontWeight: 'bold' }}>
        Turnos transcurridos: {currentMove}
      </div>
      {boardRows}
    </>
  );
}

export default function Game() {
  const [isConfigured, setIsConfigured] = useState(false);
  const [playerX, setPlayerX] = useState('Jugador 1');
  const [playerO, setPlayerO] = useState('Jugador 2');
  const [boardSize, setBoardSize] = useState(3);

  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);

  const xIsNext = currentMove % 2 === 0;
  const currentSquares = history[currentMove];

  function handleStartGame(e) {
    e.preventDefault();
    setHistory([Array(boardSize * boardSize).fill(null)]);
    setCurrentMove(0);
    setIsConfigured(true);
  }

  function handleResetGame() {
    setHistory([Array(boardSize * boardSize).fill(null)]);
    setCurrentMove(0);
  }

  function handlePlay(nextSquares) {
    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  }

  function jumpTo(nextMove) {
    setCurrentMove(nextMove);
  }

  if (!isConfigured) {
    return (
      <div className="setup-screen" style={{ padding: '20px' }}>
        <h2>Configuración del Juego</h2>
        <form onSubmit={handleStartGame}>
          <div style={{ marginBottom: '10px' }}>
            <label>Nombre Jugador 1 (X): </label>
            <input value={playerX} onChange={e => setPlayerX(e.target.value)} required />
          </div>
          <div style={{ marginBottom: '10px' }}>
            <label>Nombre Jugador 2 (O): </label>
            <input value={playerO} onChange={e => setPlayerO(e.target.value)} required />
          </div>
          <div style={{ marginBottom: '10px' }}>
            <label>Tamaño del Tablero (N): </label>
            <input 
              type="number" 
              min="3" 
              max="10" 
              value={boardSize} 
              onChange={e => setBoardSize(parseInt(e.target.value) || 3)} 
              required 
            />
          </div>
          <button type="submit">Comenzar Juego</button>
        </form>
      </div>
    );
  }

  const moves = history.map((squares, move) => {
    let description = move > 0 ? 'Ir al movimiento #' + move : 'Ir al inicio del juego';
    return (
      <li key={move}>
        <button onClick={() => jumpTo(move)}>{description}</button>
      </li>
    );
  });

  return (
    <div className="game">
      <div className="game-board">
        <Board 
          xIsNext={xIsNext} 
          squares={currentSquares} 
          onPlay={handlePlay} 
          size={boardSize}
          playerX={playerX}
          playerO={playerO}
          currentMove={currentMove}
        />
      </div>
      <div className="game-info">
        <div style={{ marginBottom: '15px' }}>
          <button onClick={handleResetGame} style={{ marginRight: '10px' }}>Reiniciar Juego</button>
          <button onClick={() => setIsConfigured(false)}>Cambiar Configuración</button>
        </div>
        <ol>{moves}</ol>
      </div>
    </div>
  );
}

function calculateWinner(squares, size) {
  if (!squares || squares.length === 0) return null;

  for (let i = 0; i < size; i++) {
    let firstElement = squares[i * size];
    if (firstElement) {
      let win = true;
      for (let j = 1; j < size; j++) {
        if (squares[i * size + j] !== firstElement) {
          win = false;
          break;
        }
      }
      if (win) return firstElement;
    }
  }

  for (let j = 0; j < size; j++) {
    let firstElement = squares[j];
    if (firstElement) {
      let win = true;
      for (let i = 1; i < size; i++) {
        if (squares[i * size + j] !== firstElement) {
          win = false;
          break;
        }
      }
      if (win) return firstElement;
    }
  }

  let firstDiag1 = squares[0];
  if (firstDiag1) {
    let win = true;
    for (let i = 1; i < size; i++) {
      if (squares[i * size + i] !== firstDiag1) {
        win = false;
        break;
      }
    }
    if (win) return firstDiag1;
  }

  let firstDiag2 = squares[size - 1];
  if (firstDiag2) {
    let win = true;
    for (let i = 1; i < size; i++) {
      if (squares[i * size + (size - 1 - i)] !== firstDiag2) {
        win = false;
        break;
      }
    }
    if (win) return firstDiag2;
  }

  return null;
}