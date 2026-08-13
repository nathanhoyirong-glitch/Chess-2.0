class Chess {
    constructor() {
        this.board = this.initializeBoard();
        this.turn = 'white';
        this.moveHistory = [];
        this.capturedPieces = { white: [], black: [] };
        this.enPassantSquare = null;
        this.castlingRights = {
            white: { kingside: true, queenside: true },
            black: { kingside: true, queenside: true }
        };
    }

    initializeBoard() {
        const board = Array(8).fill(null).map(() => Array(8).fill(null));
        
        // Black pieces
        board[0][0] = { type: 'rook', color: 'black' };
        board[0][1] = { type: 'knight', color: 'black' };
        board[0][2] = { type: 'bishop', color: 'black' };
        board[0][3] = { type: 'queen', color: 'black' };
        board[0][4] = { type: 'king', color: 'black' };
        board[0][5] = { type: 'bishop', color: 'black' };
        board[0][6] = { type: 'knight', color: 'black' };
        board[0][7] = { type: 'rook', color: 'black' };
        for (let i = 0; i < 8; i++) {
            board[1][i] = { type: 'pawn', color: 'black' };
        }

        // White pieces
        for (let i = 0; i < 8; i++) {
            board[6][i] = { type: 'pawn', color: 'white' };
        }
        board[7][0] = { type: 'rook', color: 'white' };
        board[7][1] = { type: 'knight', color: 'white' };
        board[7][2] = { type: 'bishop', color: 'white' };
        board[7][3] = { type: 'queen', color: 'white' };
        board[7][4] = { type: 'king', color: 'white' };
        board[7][5] = { type: 'bishop', color: 'white' };
        board[7][6] = { type: 'knight', color: 'white' };
        board[7][7] = { type: 'rook', color: 'white' };

        return board;
    }

    getPieceSymbol(piece) {
        if (!piece) return '';
        const symbols = {
            pawn: piece.color === 'white' ? '♙' : '♟',
            rook: piece.color === 'white' ? '♖' : '♜',
            knight: piece.color === 'white' ? '♘' : '♞',
            bishop: piece.color === 'white' ? '♗' : '♝',
            queen: piece.color === 'white' ? '♕' : '♛',
            king: piece.color === 'white' ? '♔' : '♚'
        };
        return symbols[piece.type];
    }

    isValidPosition(row, col) {
        return row >= 0 && row < 8 && col >= 0 && col < 8;
    }

    isEnemyPiece(piece, color) {
        return piece && piece.color !== color;
    }

    isFriendlyPiece(piece, color) {
        return piece && piece.color === color;
    }

    getMoves(row, col) {
        const piece = this.board[row][col];
        if (!piece) return [];

        let moves = [];

        switch (piece.type) {
            case 'pawn':
                moves = this.getPawnMoves(row, col, piece.color);
                break;
            case 'rook':
                moves = this.getStraightMoves(row, col, piece.color);
                break;
            case 'knight':
                moves = this.getKnightMoves(row, col, piece.color);
                break;
            case 'bishop':
                moves = this.getDiagonalMoves(row, col, piece.color);
                break;
            case 'queen':
                moves = [...this.getStraightMoves(row, col, piece.color), ...this.getDiagonalMoves(row, col, piece.color)];
                break;
            case 'king':
                moves = this.getKingMoves(row, col, piece.color);
                break;
        }

        return moves.filter(move => !this.isMovePuttingKingInCheck(row, col, move[0], move[1], piece.color));
    }

    getPawnMoves(row, col, color) {
        const moves = [];
        const direction = color === 'white' ? -1 : 1;
        const startRow = color === 'white' ? 6 : 1;

        // Forward move
        const forwardRow = row + direction;
        if (this.isValidPosition(forwardRow, col) && !this.board[forwardRow][col]) {
            moves.push([forwardRow, col]);

            // Double move from start
            if (row === startRow) {
                const doubleForwardRow = row + 2 * direction;
                if (!this.board[doubleForwardRow][col]) {
                    moves.push([doubleForwardRow, col]);
                }
            }
        }

        // Captures
        for (let colOffset of [-1, 1]) {
            const captureCol = col + colOffset;
            if (this.isValidPosition(forwardRow, captureCol)) {
                const targetPiece = this.board[forwardRow][captureCol];
                if (this.isEnemyPiece(targetPiece, color)) {
                    moves.push([forwardRow, captureCol]);
                }
                // En passant
                if (this.enPassantSquare && this.enPassantSquare[0] === forwardRow && this.enPassantSquare[1] === captureCol) {
                    moves.push([forwardRow, captureCol]);
                }
            }
        }

        return moves;
    }

    getStraightMoves(row, col, color) {
        const moves = [];
        const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];

        for (let [dr, dc] of directions) {
            for (let i = 1; i < 8; i++) {
                const newRow = row + dr * i;
                const newCol = col + dc * i;

                if (!this.isValidPosition(newRow, newCol)) break;

                const targetPiece = this.board[newRow][newCol];
                if (!targetPiece) {
                    moves.push([newRow, newCol]);
                } else if (this.isEnemyPiece(targetPiece, color)) {
                    moves.push([newRow, newCol]);
                    break;
                } else {
                    break;
                }
            }
        }

        return moves;
    }

    getDiagonalMoves(row, col, color) {
        const moves = [];
        const directions = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

        for (let [dr, dc] of directions) {
            for (let i = 1; i < 8; i++) {
                const newRow = row + dr * i;
                const newCol = col + dc * i;

                if (!this.isValidPosition(newRow, newCol)) break;

                const targetPiece = this.board[newRow][newCol];
                if (!targetPiece) {
                    moves.push([newRow, newCol]);
                } else if (this.isEnemyPiece(targetPiece, color)) {
                    moves.push([newRow, newCol]);
                    break;
                } else {
                    break;
                }
            }
        }

        return moves;
    }

    getKnightMoves(row, col, color) {
        const moves = [];
        const offsets = [
            [-2, -1], [-2, 1], [-1, -2], [-1, 2],
            [1, -2], [1, 2], [2, -1], [2, 1]
        ];

        for (let [dr, dc] of offsets) {
            const newRow = row + dr;
            const newCol = col + dc;

            if (this.isValidPosition(newRow, newCol)) {
                const targetPiece = this.board[newRow][newCol];
                if (!targetPiece || this.isEnemyPiece(targetPiece, color)) {
                    moves.push([newRow, newCol]);
                }
            }
        }

        return moves;
    }

    getKingMoves(row, col, color) {
        const moves = [];
        const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1], [0, 1],
            [1, -1], [1, 0], [1, 1]
        ];

        for (let [dr, dc] of directions) {
            const newRow = row + dr;
            const newCol = col + dc;

            if (this.isValidPosition(newRow, newCol)) {
                const targetPiece = this.board[newRow][newCol];
                if (!targetPiece || this.isEnemyPiece(targetPiece, color)) {
                    moves.push([newRow, newCol]);
                }
            }
        }

        // Castling
        if (!this.isInCheck(color)) {
            // Kingside castling
            if (this.castlingRights[color].kingside &&
                !this.board[row][5] && !this.board[row][6] &&
                this.board[row][7] && this.board[row][7].type === 'rook') {
                moves.push([row, 6]);
            }
            // Queenside castling
            if (this.castlingRights[color].queenside &&
                !this.board[row][1] && !this.board[row][2] && !this.board[row][3] &&
                this.board[row][0] && this.board[row][0].type === 'rook') {
                moves.push([row, 2]);
            }
        }

        return moves;
    }

    makeMove(fromRow, fromCol, toRow, toCol) {
        const piece = this.board[fromRow][fromCol];
        if (!piece || piece.color !== this.turn) return false;

        const validMoves = this.getMoves(fromRow, fromCol);
        if (!validMoves.some(move => move[0] === toRow && move[1] === toCol)) return false;

        // Capture
        const capturedPiece = this.board[toRow][toCol];
        if (capturedPiece) {
            this.capturedPieces[piece.color].push(capturedPiece);
        }

        // En passant
        if (piece.type === 'pawn' && toCol !== fromCol && !capturedPiece) {
            const captureRow = fromRow;
            this.capturedPieces[piece.color].push(this.board[captureRow][toCol]);
            this.board[captureRow][toCol] = null;
        }

        // Pawn promotion
        if (piece.type === 'pawn' && (toRow === 0 || toRow === 7)) {
            piece.type = 'queen';
        }

        // Castling
        if (piece.type === 'king' && Math.abs(toCol - fromCol) === 2) {
            if (toCol > fromCol) {
                // Kingside
                const rook = this.board[fromRow][7];
                this.board[fromRow][5] = rook;
                this.board[fromRow][7] = null;
            } else {
                // Queenside
                const rook = this.board[fromRow][0];
                this.board[fromRow][3] = rook;
                this.board[fromRow][0] = null;
            }
        }

        // Move piece
        this.board[toRow][toCol] = piece;
        this.board[fromRow][fromCol] = null;

        // Update castling rights
        if (piece.type === 'king') {
            this.castlingRights[piece.color].kingside = false;
            this.castlingRights[piece.color].queenside = false;
        } else if (piece.type === 'rook') {
            if (fromCol === 0) this.castlingRights[piece.color].queenside = false;
            if (fromCol === 7) this.castlingRights[piece.color].kingside = false;
        }

        // Update en passant
        if (piece.type === 'pawn' && Math.abs(toRow - fromRow) === 2) {
            this.enPassantSquare = [fromRow + (toRow - fromRow) / 2, fromCol];
        } else {
            this.enPassantSquare = null;
        }

        // Record move
        this.moveHistory.push({
            from: [fromRow, fromCol],
            to: [toRow, toCol],
            piece: piece.type,
            captured: capturedPiece
        });

        // Change turn
        this.turn = this.turn === 'white' ? 'black' : 'white';
        return true;
    }

    isInCheck(color) {
        const king = this.findKing(color);
        if (!king) return false;
        return this.isSquareUnderAttack(king[0], king[1], color);
    }

    findKing(color) {
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.type === 'king' && piece.color === color) {
                    return [row, col];
                }
            }
        }
        return null;
    }

    isSquareUnderAttack(row, col, color) {
        const enemyColor = color === 'white' ? 'black' : 'white';
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const piece = this.board[r][c];
                if (piece && piece.color === enemyColor) {
                    const moves = this.getPseudoLegalMoves(r, c, piece.color);
                    if (moves.some(move => move[0] === row && move[1] === col)) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    getPseudoLegalMoves(row, col) {
        const piece = this.board[row][col];
        if (!piece) return [];

        switch (piece.type) {
            case 'pawn':
                return this.getPawnMoves(row, col, piece.color);
            case 'rook':
                return this.getStraightMoves(row, col, piece.color);
            case 'knight':
                return this.getKnightMoves(row, col, piece.color);
            case 'bishop':
                return this.getDiagonalMoves(row, col, piece.color);
            case 'queen':
                return [...this.getStraightMoves(row, col, piece.color), ...this.getDiagonalMoves(row, col, piece.color)];
            case 'king':
                return this.getKingMoves(row, col, piece.color);
            default:
                return [];
        }
    }

    isMovePuttingKingInCheck(fromRow, fromCol, toRow, toCol, color) {
        const piece = this.board[fromRow][fromCol];
        const capturedPiece = this.board[toRow][toCol];

        this.board[toRow][toCol] = piece;
        this.board[fromRow][fromCol] = null;

        const inCheck = this.isInCheck(color);

        this.board[fromRow][fromCol] = piece;
        this.board[toRow][toCol] = capturedPiece;

        return inCheck;
    }

    isCheckmate(color) {
        if (!this.isInCheck(color)) return false;
        return !this.hasLegalMoves(color);
    }

    isStalemate(color) {
        if (this.isInCheck(color)) return false;
        return !this.hasLegalMoves(color);
    }

    hasLegalMoves(color) {
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === color) {
                    if (this.getMoves(row, col).length > 0) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    getAllLegalMoves(color) {
        const moves = [];
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === color) {
                    const pieceMoves = this.getMoves(row, col);
                    for (let move of pieceMoves) {
                        moves.push({
                            from: [row, col],
                            to: move,
                            piece: piece
                        });
                    }
                }
            }
        }
        return moves;
    }

    undoMove() {
        if (this.moveHistory.length === 0) return false;
        const move = this.moveHistory.pop();
        const piece = this.board[move.to[0]][move.to[1]];
        this.board[move.from[0]][move.from[1]] = piece;
        this.board[move.to[0]][move.to[1]] = move.captured || null;
        this.turn = this.turn === 'white' ? 'black' : 'white';
        return true;
    }

    clone() {
        const newChess = new Chess();
        newChess.board = JSON.parse(JSON.stringify(this.board));
        newChess.turn = this.turn;
        newChess.moveHistory = JSON.parse(JSON.stringify(this.moveHistory));
        newChess.capturedPieces = JSON.parse(JSON.stringify(this.capturedPieces));
        newChess.enPassantSquare = this.enPassantSquare ? [...this.enPassantSquare] : null;
        newChess.castlingRights = JSON.parse(JSON.stringify(this.castlingRights));
        return newChess;
    }
}