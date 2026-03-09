/* Constants */
const ROWS = 6;
const COLS = 7;
let board = []; 
let currentPlayer = 1;
let gameActive = true;
let lastMove = { r: -1, c: -1 };

function initModel() {
    board = Array(ROWS).fill(null).map(() => Array(COLS).fill(0));
}

/* Game logic */
function handleMove(colIndex) {
    if (!gameActive) return;

    let rowToPlace = -1;
    for (let r = ROWS - 1; r >= 0; r--) {
        if (board[r][colIndex] === 0) {
            rowToPlace = r;
            break;
        }
    }

    if (rowToPlace !== -1) {
        board[rowToPlace][colIndex] = currentPlayer;
        lastMove = { r: rowToPlace, c: colIndex }; 
        
        // Update turn, check win, and re-render
        currentPlayer = currentPlayer === 1 ? 2 : 1;
        updateStatus();
        checkWin(rowToPlace, colIndex);
        renderBoard();
    }
}

function checkWin(row, col) {
    const player = board[row][col];
    const directions = [[0, 1], [1, 0], [1, 1], [1, -1]];

    for (let [dr, dc] of directions) {
        let count = 1;
        count += countInDirection(row, col, dr, dc, player);
        count += countInDirection(row, col, -dr, -dc, player);

        if (count >= 4) {
            announceWinner(player);
            return true;
        }
    }
    
    if (board[0].every(cell => cell !== 0)) {
        announceDraw();
    }
    return false;
}

function countInDirection(row, col, dr, dc, player) {
    let count = 0;
    let r = row + dr;
    let c = col + dc;
    while (r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r][c] === player) {
        count++;
        r += dr;
        c += dc;
    }
    return count;
}

/* UI logic */
function renderBoard() {
    const boardElement = document.getElementById('game-board');
    boardElement.innerHTML = ''; 

    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            
            if (board[r][c] !== 0) {
                const piece = document.createElement('div');
                piece.classList.add('piece', board[r][c] === 1 ? 'p1' : 'p2');
                if (r === lastMove.r && c === lastMove.c) {
                    piece.classList.add('new-piece');
                }
                cell.appendChild(piece);
            }
            
            // Attach listeners
            cell.addEventListener('click', () => handleMove(c));
            cell.addEventListener('mouseenter', () => {
                if(gameActive && board[0][c] === 0) cell.style.backgroundColor = "#505050";
            });
            cell.addEventListener('mouseleave', () => {
                cell.style.backgroundColor = "var(--empty-color)";
            });
            boardElement.appendChild(cell);
        }
    }
}

function updateStatus() {
    const status = document.getElementById('status-text');
    status.innerText = `Player ${currentPlayer}'s Turn`; 
    status.style.color = currentPlayer === 1 ? 'red' : 'gold';
}

function announceWinner(player) {
    gameActive = false;
    const status = document.getElementById('status-text');
    status.innerText = `Player ${player} Wins!`; 
    status.style.color = player === 1 ? 'var(--player1-color)' : 'var(--player2-color)';
    status.classList.add('winner-animation'); 
}

function announceDraw() {
    gameActive = false;
    document.getElementById('status-text').innerText = "It's a Draw!"; 
}

/* Event listener */
document.getElementById('reset-btn').addEventListener('click', () => {
    initModel();
    gameActive = true;
    currentPlayer = 1;
    const status = document.getElementById('status-text');
    status.innerText = "Player 1's Turn";
    status.style.fontSize = "1rem";
    status.style.color = "white";
    renderBoard();
});

// Run on page load
initModel();
renderBoard();