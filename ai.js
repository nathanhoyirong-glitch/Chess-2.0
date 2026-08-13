class ChessAI {
    constructor(difficulty = 'medium') {
        this.difficulty = difficulty;
        this.pieceValues = {
            pawn: 1,
            knight: 3,
            bishop: 3,
            rook: 5,
            queen: 9,
            king: 0
        };
    }

    getBestMove(chess) {
        switch (this.difficulty) {
            case 'easy':
                return this.getRandomMove(chess);
            case 'medium':
                return this.getMediumMove(chess);
            case 'hard':
                return this.getHardMove(chess);
            default:
                return this.getMediumMove(chess);
        }
    }

    getRandomMove(chess) {
        const legalMoves = chess.getAllLegalMoves('black');
        if (legalMoves.length === 0) return null;
        return legalMoves[Math.floor(Math.random() * legalMoves.length)];
    }

    getMediumMove(chess) {
        const legalMoves = chess.getAllLegalMoves('black');
        if (legalMoves.length === 0) return null;

        // Look for captures
        const captures = legalMoves.filter(move => chess.board[move.to[0]][move.to[1]] !== null);
        if (captures.length > 0) {
            return captures.reduce((best, move) => {
                const capturedValue = this.pieceValues[chess.board[move.to[0]][move.to[1]].type];
                const bestCapturedValue = this.pieceValues[chess.board[best.to[0]][best.to[1]]?.type] || 0;
                return capturedValue > bestCapturedValue ? move : best;
            });
        }

        // Look for check opportunities
        const checkMoves = legalMoves.filter(move => {
            const testChess = chess.clone();
            testChess.makeMove(move.from[0], move.from[1], move.to[0], move.to[1]);
            return testChess.isInCheck('white');
        });
        if (checkMoves.length > 0) {
            return checkMoves[0];
        }

        return legalMoves[Math.floor(Math.random() * legalMoves.length)];
    }

    getHardMove(chess) {
        const depth = 3;
        let bestMove = null;
        let bestScore = -Infinity;

        const legalMoves = chess.getAllLegalMoves('black');
        if (legalMoves.length === 0) return null;

        for (let move of legalMoves) {
            const testChess = chess.clone();
            testChess.makeMove(move.from[0], move.from[1], move.to[0], move.to[1]);
            const score = this.minimax(testChess, depth - 1, -Infinity, Infinity, false);
            if (score > bestScore) {
                bestScore = score;
                bestMove = move;
            }
        }

        return bestMove;
    }

    minimax(chess, depth, alpha, beta, isMaximizing) {
        if (depth === 0) {
            return this.evaluateBoard(chess);
        }

        const color = isMaximizing ? 'black' : 'white';
        const legalMoves = chess.getAllLegalMoves(color);

        if (legalMoves.length === 0) {
            if (chess.isCheckmate(color)) {
                return isMaximizing ? -1000 : 1000;
            }
            return 0;
        }

        if (isMaximizing) {
            let maxScore = -Infinity;
            for (let move of legalMoves) {
                const testChess = chess.clone();
                testChess.makeMove(move.from[0], move.from[1], move.to[0], move.to[1]);
                const score = this.minimax(testChess, depth - 1, alpha, beta, false);
                maxScore = Math.max(score, maxScore);
                alpha = Math.max(alpha, score);
                if (beta <= alpha) break;
            }
            return maxScore;
        } else {
            let minScore = Infinity;
            for (let move of legalMoves) {
                const testChess = chess.clone();
                testChess.makeMove(move.from[0], move.from[1], move.to[0], move.to[1]);
                const score = this.minimax(testChess, depth - 1, alpha, beta, true);
                minScore = Math.min(score, minScore);
                beta = Math.min(beta, score);
                if (beta <= alpha) break;
            }
            return minScore;
        }
    }

    evaluateBoard(chess) {
        let score = 0;

        // Material evaluation
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = chess.board[row][col];
                if (piece) {
                    const value = this.pieceValues[piece.type];
                    if (piece.color === 'black') {
                        score += value;
                    } else {
                        score -= value;
                    }
                }
            }
        }

        // Positional evaluation
        score += this.getPositionalScore(chess, 'black') * 0.1;
        score -= this.getPositionalScore(chess, 'white') * 0.1;

        // Check bonus
        if (chess.isInCheck('white')) score += 5;
        if (chess.isInCheck('black')) score -= 5;

        // Checkmate/Stalemate
        if (chess.isCheckmate('white')) score += 1000;
        if (chess.isCheckmate('black')) score -= 1000;

        return score;
    }

    getPositionalScore(chess, color) {
        let score = 0;
        const center = [[3, 3], [3, 4], [4, 3], [4, 4]];
        const extendedCenter = [[2, 2], [2, 3], [2, 4], [2, 5], [3, 2], [3, 5], [4, 2], [4, 5], [5, 2], [5, 3], [5, 4], [5, 5]];

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = chess.board[row][col];
                if (piece && piece.color === color) {
                    if (piece.type === 'pawn') {
                        const pawnRow = color === 'white' ? 6 - row : row;
                        score += Math.min(pawnRow, 4);
                    }
                    if (center.some(c => c[0] === row && c[1] === col)) {
                        score += piece.type === 'king' ? -1 : 3;
                    } else if (extendedCenter.some(c => c[0] === row && c[1] === col)) {
                        score += piece.type === 'king' ? -1 : 1;
                    }
                }
            }
        }
        return score;
    }
}