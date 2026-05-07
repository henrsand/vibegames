class Minesweeper {
    constructor() {
        this.board = [];
        this.rows = 9;
        this.cols = 9;
        this.mines = 10;
        this.gameOver = false;
        this.gameWon = false;
        this.firstClick = true;
        this.flaggedCells = 0;
        this.revealedCells = 0;
        this.timer = 0;
        this.timerInterval = null;
        
        this.gameBoard = document.getElementById('game-board');
        this.mineCount = document.getElementById('mine-count');
        this.timerDisplay = document.getElementById('timer');
        this.resetBtn = document.getElementById('reset-btn');
        this.difficultySelect = document.getElementById('difficulty');
        
        this.initGame();
        this.setupEventListeners();
    }
    
    initGame() {
        this.clearTimer();
        this.timer = 0;
        this.updateTimer();
        this.gameOver = false;
        this.gameWon = false;
        this.firstClick = true;
        this.flaggedCells = 0;
        this.revealedCells = 0;
        this.resetBtn.textContent = '🙂';
        this.gameBoard.className = '';
        
        this.createBoard();
        this.renderBoard();
        this.updateMineCount();
    }
    
    setupEventListeners() {
        this.resetBtn.addEventListener('click', () => this.initGame());
        this.difficultySelect.addEventListener('change', () => this.changeDifficulty());
    }
    
    changeDifficulty() {
        const difficulty = this.difficultySelect.value;
        switch (difficulty) {
            case 'beginner':
                this.rows = 9;
                this.cols = 9;
                this.mines = 10;
                break;
            case 'intermediate':
                this.rows = 16;
                this.cols = 16;
                this.mines = 40;
                break;
            case 'expert':
                this.rows = 16;
                this.cols = 30;
                this.mines = 99;
                break;
        }
        this.initGame();
    }
    
    createBoard() {
        this.board = [];
        for (let i = 0; i < this.rows; i++) {
            this.board[i] = [];
            for (let j = 0; j < this.cols; j++) {
                this.board[i][j] = {
                    isMine: false,
                    isRevealed: false,
                    isFlagged: false,
                    neighborMines: 0
                };
            }
        }
    }
    
    placeMines(excludeRow, excludeCol) {
        let minesPlaced = 0;
        while (minesPlaced < this.mines) {
            const row = Math.floor(Math.random() * this.rows);
            const col = Math.floor(Math.random() * this.cols);
            
            if (!this.board[row][col].isMine && !(row === excludeRow && col === excludeCol)) {
                this.board[row][col].isMine = true;
                minesPlaced++;
            }
        }
        
        this.calculateNeighborMines();
    }
    
    calculateNeighborMines() {
        for (let i = 0; i < this.rows; i++) {
            for (let j = 0; j < this.cols; j++) {
                if (!this.board[i][j].isMine) {
                    let count = 0;
                    for (let di = -1; di <= 1; di++) {
                        for (let dj = -1; dj <= 1; dj++) {
                            const ni = i + di;
                            const nj = j + dj;
                            if (ni >= 0 && ni < this.rows && nj >= 0 && nj < this.cols) {
                                if (this.board[ni][nj].isMine) {
                                    count++;
                                }
                            }
                        }
                    }
                    this.board[i][j].neighborMines = count;
                }
            }
        }
    }
    
    renderBoard() {
        this.gameBoard.innerHTML = '';
        this.gameBoard.style.width = (this.cols * 25) + 'px';
        
        for (let i = 0; i < this.rows; i++) {
            const row = document.createElement('div');
            row.className = 'row';
            
            for (let j = 0; j < this.cols; j++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = i;
                cell.dataset.col = j;
                
                cell.addEventListener('click', (e) => this.handleCellClick(e));
                cell.addEventListener('contextmenu', (e) => this.handleRightClick(e));
                
                row.appendChild(cell);
            }
            
            this.gameBoard.appendChild(row);
        }
    }
    
    handleCellClick(event) {
        if (this.gameOver || this.gameWon) return;
        
        const row = parseInt(event.target.dataset.row);
        const col = parseInt(event.target.dataset.col);
        const cell = this.board[row][col];
        
        if (cell.isFlagged || cell.isRevealed) return;
        
        if (this.firstClick) {
            this.firstClick = false;
            this.placeMines(row, col);
            this.startTimer();
        }
        
        this.revealCell(row, col);
        this.updateDisplay();
        this.checkWinCondition();
    }
    
    handleRightClick(event) {
        event.preventDefault();
        if (this.gameOver || this.gameWon) return;
        
        const row = parseInt(event.target.dataset.row);
        const col = parseInt(event.target.dataset.col);
        const cell = this.board[row][col];
        
        if (cell.isRevealed) return;
        
        if (cell.isFlagged) {
            cell.isFlagged = false;
            this.flaggedCells--;
        } else {
            cell.isFlagged = true;
            this.flaggedCells++;
        }
        
        this.updateDisplay();
        this.updateMineCount();
    }
    
    revealCell(row, col) {
        const cell = this.board[row][col];
        
        if (cell.isRevealed || cell.isFlagged) return;
        
        cell.isRevealed = true;
        this.revealedCells++;
        
        if (cell.isMine) {
            this.gameOver = true;
            this.resetBtn.textContent = '💀';
            this.gameBoard.className = 'game-over';
            this.clearTimer();
            this.revealAllMines();
            return;
        }
        
        if (cell.neighborMines === 0) {
            for (let di = -1; di <= 1; di++) {
                for (let dj = -1; dj <= 1; dj++) {
                    const ni = row + di;
                    const nj = col + dj;
                    if (ni >= 0 && ni < this.rows && nj >= 0 && nj < this.cols) {
                        this.revealCell(ni, nj);
                    }
                }
            }
        }
    }
    
    revealAllMines() {
        for (let i = 0; i < this.rows; i++) {
            for (let j = 0; j < this.cols; j++) {
                if (this.board[i][j].isMine) {
                    this.board[i][j].isRevealed = true;
                }
            }
        }
        this.updateDisplay();
    }
    
    updateDisplay() {
        const cells = this.gameBoard.querySelectorAll('.cell');
        cells.forEach(cellElement => {
            const row = parseInt(cellElement.dataset.row);
            const col = parseInt(cellElement.dataset.col);
            const cell = this.board[row][col];
            
            cellElement.className = 'cell';
            cellElement.textContent = '';
            
            if (cell.isFlagged) {
                cellElement.classList.add('flagged');
            } else if (cell.isRevealed) {
                cellElement.classList.add('revealed');
                
                if (cell.isMine) {
                    cellElement.classList.add('mine');
                } else if (cell.neighborMines > 0) {
                    cellElement.textContent = cell.neighborMines;
                    cellElement.classList.add(`number-${cell.neighborMines}`);
                }
            }
        });
    }
    
    updateMineCount() {
        const remaining = this.mines - this.flaggedCells;
        this.mineCount.textContent = remaining.toString().padStart(3, '0');
    }
    
    checkWinCondition() {
        const totalCells = this.rows * this.cols;
        const cellsToReveal = totalCells - this.mines;
        
        if (this.revealedCells === cellsToReveal) {
            this.gameWon = true;
            this.resetBtn.textContent = '🎉';
            this.gameBoard.className = 'game-won';
            this.clearTimer();
            
            for (let i = 0; i < this.rows; i++) {
                for (let j = 0; j < this.cols; j++) {
                    if (this.board[i][j].isMine && !this.board[i][j].isFlagged) {
                        this.board[i][j].isFlagged = true;
                        this.flaggedCells++;
                    }
                }
            }
            this.updateDisplay();
            this.updateMineCount();
        }
    }
    
    startTimer() {
        this.timerInterval = setInterval(() => {
            this.timer++;
            this.updateTimer();
        }, 1000);
    }
    
    clearTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }
    
    updateTimer() {
        this.timerDisplay.textContent = this.timer.toString().padStart(3, '0');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new Minesweeper();
});