class ChessGame {
    constructor() {
        this.chess = new Chess();
        this.ai = new ChessAI('medium');
        this.selectedSquare = null;
        this.validMoves = [];
        this.gameOver = false;
        this.aiThinking = false;
        this.init();
    }

    init() {
        this.renderBoard();
        this.setupEventListeners();
        this.updateStatus();
    }

    setupEventListeners() {
        const board = document.getElementById('board');
        board.addEventListener('click', (e) => this.handleSquareClick(e));

        document.getElementById('newGameBtn').addEventListener('click', () => this.newGame());
        document.getElementById('undoBtn').addEventListener('click', () => this.undo());
        document.getElementById('difficulty').addEventListener('change', (e) => this.changeDifficulty(e));
    }

    handleSquareClick(e) {
        if (this.aiThinking || this.gameOver || this.chess.turn !== 'white') return;

        const square = e.target.closest('.square');
        if (!square) return;

        const col = Array.from(square.parentNode.children).indexOf(square) % 8;
        const row = Math.floor(Array.from(square.parentNode.children).indexOf(square) / 8);

        if (this.selectedSquare === null) {
            const piece = this.chess.board[row][col];
            if (piece && piece.color === 'white') {
                this.selectedSquare = [row, col];
                this.validMoves = this.chess.getMoves(row, col);
                this.renderBoard();
            }
        } else {
            if (this.selectedSquare[0] === row && this.selectedSquare[1] === col) {
                this.selectedSquare = null;
                this.validMoves = [];
                this.renderBoard();
            } else if (this.validMoves.some(move => move[0] === row && move[1] === col)) {
                this.makePlayerMove(this.selectedSquare[0], this.selectedSquare[1], row, col);
            } else {
                const piece = this.chess.board[row][col];
                if (piece && piece.color === 'white') {
                    this.selectedSquare = [row, col];
                    this.validMoves = this.chess.getMoves(row, col);
                    this.renderBoard();
                }
            }
        }
    }

    makePlayerMove(fromRow, fromCol, toRow, toCol) {
        if (this.chess.makeMove(fromRow, fromCol, toRow, toCol)) {
            this.selectedSquare = null;
            this.validMoves = [];
            this.renderBoard();
            this.updateStatus();
            this.updateMoveHistory();

            if (this.isGameOver()) {
                this.gameOver = true;
                return;
            }

            setTimeout(() => this.makeAIMove(), 500);
        }
    }

    makeAIMove() {
        if (this.chess.turn !== 'black' || this.gameOver) return;

        this.aiThinking = true;
        this.updateStatus();

        setTimeout(() => {
            const move = this.ai.getBestMove(this.chess);
            if (move) {
                this.chess.makeMove(move.from[0], move.from[1], move.to[0], move.to[1]);
                this.renderBoard();
                this.updateStatus();
                this.updateMoveHistory();
            }

            if (this.isGameOver()) {
                this.gameOver = true;
            }

            this.aiThinking = false;
        }, 500);
    }

    isGameOver() {
        if (this.chess.isCheckmate(this.chess.turn)) {
            return true;
        }
        if (this.chess.isStalemate(this.chess.turn)) {
            return true;
        }
        return false;
    }

    renderBoard() {
        const board = document.getElementById('board');
        board.innerHTML = '';

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const square = document.createElement('div');
                square.className = 'square';
                square.classList.add((row + col) % 2 === 0 ? 'light' : 'dark');

                if (this.selectedSquare && this.selectedSquare[0] === row && this.selectedSquare[1] === col) {
                    square.classList.add('selected');
                }

                if (this.validMoves.some(move => move[0] === row && move[1] === col)) {
                    square.classList.add('highlight');
                }

                const piece = this.chess.board[row][col];
                if (piece) {
                    const symbol = this.chess.getPieceSymbol(piece);
                    square.innerHTML = `<span class="piece">${symbol}</span>`;
                }

                board.appendChild(square);
            }
        }
    }

    updateStatus() {
        const status = document.getElementById('status');
        let message = '';

        if (this.gameOver) {
            if (this.chess.isCheckmate(this.chess.turn)) {
                message = this.chess.turn === 'white' ? '♛ Black Wins! ♛' : '♕ White Wins! ♕';
            } else if (this.chess.isStalemate(this.chess.turn)) {
                message = 'Stalemate - Draw!';
            }
        } else if (this.aiThinking) {
            message = '🤖 AI is thinking...';
        } else if (this.chess.isInCheck(this.chess.turn)) {
            message = `${this.chess.turn.toUpperCase()} is in Check!`;
        } else {
            message = `${this.chess.turn.toUpperCase()}'s Turn`;
        }

        status.textContent = message;

        // Update captured pieces
        this.updateCaptured();
    }

    updateCaptured() {
        const capturedBlack = document.getElementById('capturedBlack');
        const capturedWhite = document.getElementById('capturedWhite');

        capturedBlack.textContent = this.chess.capturedPieces.white
            .map(p => this.chess.getPieceSymbol(p))
            .join(' ');

        capturedWhite.textContent = this.chess.capturedPieces.black
            .map(p => this.chess.getPieceSymbol(p))
            .join(' ');
    }

    updateMoveHistory() {
        const historyDiv = document.getElementById('moveHistory');
        historyDiv.innerHTML = '';

        this.chess.moveHistory.forEach((move, index) => {
            const moveNumber = Math.floor(index / 2) + 1;
            const isWhiteMove = index % 2 === 0;
            const fromSquare = this.squareToNotation(move.from[0], move.from[1]);
            const toSquare = this.squareToNotation(move.to[0], move.to[1]);
            const moveText = `${move.piece.charAt(0).toUpperCase()}${fromSquare}→${toSquare}`;

            const moveItem = document.createElement('div');
            moveItem.className = `move-item ${isWhiteMove ? '' : 'ai'}`;
            moveItem.textContent = `${moveNumber}. ${moveText}`;
            historyDiv.appendChild(moveItem);
        });
    }

    squareToNotation(row, col) {
        return String.fromCharCode(97 + col) + (8 - row);
    }

    newGame() {
        this.chess = new Chess();
        this.selectedSquare = null;
        this.validMoves = [];
        this.gameOver = false;
        this.aiThinking = false;
        this.renderBoard();
        this.updateStatus();
        document.getElementById('moveHistory').innerHTML = '';
    }

    undo() {
        if (this.gameOver || this.aiThinking) return;
        if (this.chess.moveHistory.length < 2) return;

        this.chess.undoMove();
        this.chess.undoMove();
        this.gameOver = false;
        this.renderBoard();
        this.updateStatus();
        this.updateMoveHistory();
    }

    changeDifficulty(e) {
        this.ai.difficulty = e.target.value;
        console.log(`Difficulty changed to: ${e.target.value}`);
    }
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.game = new ChessGame();
});