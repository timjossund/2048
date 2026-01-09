class Game2048 {
    constructor() {
        this.size = 4;
        this.grid = [];
        this.score = 0;
        this.best = localStorage.getItem('best2048') || 0;
        this.tileContainer = document.getElementById('tile-container');
        this.scoreElement = document.getElementById('score');
        this.bestElement = document.getElementById('best');
        this.messageContainer = document.getElementById('game-message');
        
        this.init();
        this.setupEventListeners();
    }
    
    init() {
        this.grid = Array(this.size).fill().map(() => Array(this.size).fill(0));
        this.score = 0;
        this.updateScore();
        this.clearTiles();
        this.addRandomTile();
        this.addRandomTile();
        this.updateDisplay();
        this.hideMessage();
    }
    
    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
                e.preventDefault();
                this.handleMove(e.key.replace('Arrow', '').toLowerCase());
            }
        });
        
        let touchStartX = 0;
        let touchStartY = 0;
        
        document.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        });
        
        document.addEventListener('touchend', (e) => {
            if (!touchStartX || !touchStartY) return;
            
            let touchEndX = e.changedTouches[0].clientX;
            let touchEndY = e.changedTouches[0].clientY;
            
            let dx = touchEndX - touchStartX;
            let dy = touchEndY - touchStartY;
            
            if (Math.abs(dx) > Math.abs(dy)) {
                if (dx > 0) {
                    this.handleMove('right');
                } else {
                    this.handleMove('left');
                }
            } else {
                if (dy > 0) {
                    this.handleMove('down');
                } else {
                    this.handleMove('up');
                }
            }
            
            touchStartX = 0;
            touchStartY = 0;
        });
    }
    
    handleMove(direction) {
        let previousGrid = this.grid.map(row => [...row]);
        let moved = false;
        
        switch(direction) {
            case 'left':
                moved = this.moveLeft();
                break;
            case 'right':
                moved = this.moveRight();
                break;
            case 'up':
                moved = this.moveUp();
                break;
            case 'down':
                moved = this.moveDown();
                break;
        }
        
        if (moved) {
            this.addRandomTile();
            this.updateDisplay();
            this.updateScore();
            
            if (this.isGameWon()) {
                this.showMessage('You win!', 'game-won');
            } else if (this.isGameOver()) {
                this.showMessage('Game over!', 'game-over');
            }
        }
    }
    
    moveLeft() {
        let moved = false;
        
        for (let row = 0; row < this.size; row++) {
            let newRow = this.grid[row].filter(val => val !== 0);
            
            for (let i = 0; i < newRow.length - 1; i++) {
                if (newRow[i] === newRow[i + 1]) {
                    newRow[i] *= 2;
                    this.score += newRow[i];
                    newRow.splice(i + 1, 1);
                }
            }
            
            while (newRow.length < this.size) {
                newRow.push(0);
            }
            
            if (JSON.stringify(this.grid[row]) !== JSON.stringify(newRow)) {
                moved = true;
                this.grid[row] = newRow;
            }
        }
        
        return moved;
    }
    
    moveRight() {
        let moved = false;
        
        for (let row = 0; row < this.size; row++) {
            let newRow = this.grid[row].filter(val => val !== 0);
            
            for (let i = newRow.length - 1; i > 0; i--) {
                if (newRow[i] === newRow[i - 1]) {
                    newRow[i] *= 2;
                    this.score += newRow[i];
                    newRow.splice(i - 1, 1);
                    i--;
                }
            }
            
            while (newRow.length < this.size) {
                newRow.unshift(0);
            }
            
            if (JSON.stringify(this.grid[row]) !== JSON.stringify(newRow)) {
                moved = true;
                this.grid[row] = newRow;
            }
        }
        
        return moved;
    }
    
    moveUp() {
        let moved = false;
        
        for (let col = 0; col < this.size; col++) {
            let column = [];
            for (let row = 0; row < this.size; row++) {
                column.push(this.grid[row][col]);
            }
            
            let newColumn = column.filter(val => val !== 0);
            
            for (let i = 0; i < newColumn.length - 1; i++) {
                if (newColumn[i] === newColumn[i + 1]) {
                    newColumn[i] *= 2;
                    this.score += newColumn[i];
                    newColumn.splice(i + 1, 1);
                }
            }
            
            while (newColumn.length < this.size) {
                newColumn.push(0);
            }
            
            for (let row = 0; row < this.size; row++) {
                if (this.grid[row][col] !== newColumn[row]) {
                    moved = true;
                    this.grid[row][col] = newColumn[row];
                }
            }
        }
        
        return moved;
    }
    
    moveDown() {
        let moved = false;
        
        for (let col = 0; col < this.size; col++) {
            let column = [];
            for (let row = 0; row < this.size; row++) {
                column.push(this.grid[row][col]);
            }
            
            let newColumn = column.filter(val => val !== 0);
            
            for (let i = newColumn.length - 1; i > 0; i--) {
                if (newColumn[i] === newColumn[i - 1]) {
                    newColumn[i] *= 2;
                    this.score += newColumn[i];
                    newColumn.splice(i - 1, 1);
                    i--;
                }
            }
            
            while (newColumn.length < this.size) {
                newColumn.unshift(0);
            }
            
            for (let row = 0; row < this.size; row++) {
                if (this.grid[row][col] !== newColumn[row]) {
                    moved = true;
                    this.grid[row][col] = newColumn[row];
                }
            }
        }
        
        return moved;
    }
    
    addRandomTile() {
        let emptyCells = [];
        
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                if (this.grid[row][col] === 0) {
                    emptyCells.push({row, col});
                }
            }
        }
        
        if (emptyCells.length > 0) {
            let randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
            this.grid[randomCell.row][randomCell.col] = Math.random() < 0.9 ? 2 : 4;
        }
    }
    
    updateDisplay() {
        this.clearTiles();
        
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                if (this.grid[row][col] !== 0) {
                    this.createTile(row, col, this.grid[row][col]);
                }
            }
        }
    }
    
    createTile(row, col, value) {
        const tile = document.createElement('div');
        tile.className = `tile tile-${value} tile-new`;
        tile.textContent = value;
        tile.style.left = `${col * 121.25}px`;
        tile.style.top = `${row * 121.25}px`;
        
        this.tileContainer.appendChild(tile);
        
        setTimeout(() => {
            tile.classList.remove('tile-new');
        }, 200);
    }
    
    clearTiles() {
        this.tileContainer.innerHTML = '';
    }
    
    updateScore() {
        this.scoreElement.textContent = this.score;
        
        if (this.score > this.best) {
            this.best = this.score;
            this.bestElement.textContent = this.best;
            localStorage.setItem('best2048', this.best);
        }
        
        this.bestElement.textContent = this.best;
    }
    
    isGameWon() {
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                if (this.grid[row][col] === 2048) {
                    return true;
                }
            }
        }
        return false;
    }
    
    isGameOver() {
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                if (this.grid[row][col] === 0) {
                    return false;
                }
                
                if (col < this.size - 1 && this.grid[row][col] === this.grid[row][col + 1]) {
                    return false;
                }
                
                if (row < this.size - 1 && this.grid[row][col] === this.grid[row + 1][col]) {
                    return false;
                }
            }
        }
        return true;
    }
    
    showMessage(text, className) {
        this.messageContainer.querySelector('p').textContent = text;
        this.messageContainer.className = `game-message ${className}`;
        this.messageContainer.style.display = 'block';
    }
    
    hideMessage() {
        this.messageContainer.style.display = 'none';
    }
    
    restart() {
        this.init();
    }
}

const game = new Game2048();
