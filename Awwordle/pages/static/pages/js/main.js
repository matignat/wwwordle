"use strict";
(() => {
  // pages/static/pages/ts/main.ts
  var wordsByLength = null;
  async function loadWords() {
    const response = await fetch(window.WORDS_JSON_URL);
    if (!response.ok) {
      throw new Error("Nie uda\u0142o si\u0119 wczyta\u0107 words-by-length.json");
    }
    wordsByLength = await response.json();
  }
  var Game = class {
    constructor(targetWord, rows = 6, cols = 5) {
      this.currentRow = 0;
      this.currentCol = 0;
      this.isGameOver = false;
      this.isWon = false;
      this.hasStarted = false;
      this.resultSubmitted = false;
      // Obsługuje kliknięcia na wirtualnej klawiaturze
      this.handleVirtualKeyboardClick = (event) => {
        const target = event.target;
        if (!(target instanceof Element)) return;
        const button = target.closest("button[data-key]");
        if (!(button instanceof HTMLButtonElement)) return;
        const key = button.dataset.key;
        if (!key) return;
        this.handleKeyInput(key);
      };
      // Fizyczna klawiatura - obsługuje wpisywanie liter, backspace i enter.
      this.handleKeydown = (event) => {
        const key = event.key;
        if (key === "Enter" || key === "Backspace" || /^[a-zA-Z]$/.test(key)) {
          event.preventDefault();
          this.handleKeyInput(key);
        }
      };
      // Obie klawiatury (fizyczna i wirtualna) korzystają z tej samej funkcji do obsługi eventu.
      this.handleKeyInput = (key) => {
        if (this.isGameOver) return;
        this.hideStartOverlay();
        if (key === "Enter") {
          console.log("Enter pressed");
          const guess = this.board[this.currentRow].map((tile) => tile.letter).join("");
          this.makeGuess(guess);
          this.renderBoard();
        } else if (key === "Backspace") {
          console.log("Backspace pressed");
          if (this.currentCol > 0) {
            this.currentCol--;
            this.board[this.currentRow][this.currentCol] = { letter: "", value: "empty" };
          }
          this.renderBoard();
        } else {
          const letter = key.toUpperCase();
          if (!/^[A-Z]$/.test(letter)) {
            return;
          }
          if (this.currentCol >= this.cols) {
            return;
          }
          console.log("Typing letter: ", key);
          if (!this.hasStarted) {
            this.hasStarted = true;
          }
          this.board[this.currentRow][this.currentCol] = { letter, value: "typing" };
          this.currentCol++;
          this.renderBoard();
        }
        return;
      };
      this.targetWord = targetWord.toUpperCase();
      this.board = this.createBoard(rows, cols);
      this.rows = rows;
      this.cols = cols;
    }
    // Tworzymy i wypełniamy plansze pustymi tile
    createBoard(rows, cols) {
      const board = [];
      for (let i = 0; i < rows; i++) {
        const row = [];
        for (let j = 0; j < cols; j++) {
          row.push({ letter: "", value: "empty" });
        }
        board.push(row);
      }
      return board;
    }
    // Przy każdym update'cie planszy renderuję ją od nowa.
    renderBoard() {
      const boardElement = document.getElementById("board");
      if (!(boardElement instanceof HTMLDivElement)) return;
      boardElement.innerHTML = "";
      boardElement.style.gridTemplateColumns = `repeat(${this.cols}, 56px)`;
      for (let row = 0; row < this.rows; row++) {
        for (let col = 0; col < this.cols; col++) {
          const tile = this.board[row][col];
          const tileElement = document.createElement("div");
          tileElement.classList.add("tile");
          tileElement.textContent = tile.letter;
          tileElement.classList.add(tile.value);
          boardElement.appendChild(tileElement);
        }
      }
    }
    // Chowa overlay "Type to play" po pierwszej interakcji z grą.
    hideStartOverlay() {
      const overlay = document.getElementById("start-overlay");
      if (!(overlay instanceof HTMLButtonElement)) return;
      overlay.classList.add("is-hidden");
    }
    // Pokazuje overlay (Type to play) ponownie po utworzeniu nowej gry.
    showStartOverlay() {
      const overlay = document.getElementById("start-overlay");
      if (!(overlay instanceof HTMLButtonElement)) return;
      overlay.classList.remove("is-hidden");
    }
    // Robię tak, żeby virtualny i fizyczny klawisz działały na tej samej logice,
    // czyli oba wywołują handleKeyInput.
    setupInputListeners() {
      document.addEventListener("keydown", this.handleKeydown);
      const keyboard = document.getElementById("keyboard");
      if (keyboard instanceof HTMLElement) {
        keyboard.addEventListener("click", this.handleVirtualKeyboardClick);
      }
    }
    // Usuwam listenery przy tworzeniu nowej gry, żeby nie dublować eventów.
    destroyInputListeners() {
      document.removeEventListener("keydown", this.handleKeydown);
      const keyboard = document.getElementById("keyboard");
      if (keyboard instanceof HTMLElement) {
        keyboard.removeEventListener("click", this.handleVirtualKeyboardClick);
      }
    }
    // Aktualizuje stan klawisza na wirtualnej klawiaturze po każdej próbie i zmienia kolor.
    updateVirtualKey(letter, state) {
      const virtualKey = document.querySelector(`button[data-key="${letter}"]`);
      if (!(virtualKey instanceof HTMLButtonElement)) return;
      if (virtualKey.classList.contains("key--correct")) return;
      virtualKey.classList.remove("key--correct", "key--misplaced", "key--wrong");
      if (state === "correct") {
        virtualKey.classList.add("key--correct");
      } else if (state === "misplaced") {
        virtualKey.classList.add("key--misplaced");
      } else {
        virtualKey.classList.add("key--wrong");
      }
    }
    // Polkazuje popup z traget wordem
    showScorePopup(score) {
      const popup = document.getElementById("score-popup");
      const scoreValue = document.getElementById("score-popup-value");
      if (!(popup instanceof HTMLDivElement)) return;
      if (!(scoreValue instanceof HTMLParagraphElement)) return;
      const message = score > 0 ? `You earned ${score} points! The word was ` : "No points this round! The word was ";
      scoreValue.textContent = message;
      const wordSpan = document.createElement("span");
      wordSpan.textContent = this.targetWord;
      wordSpan.classList.add("target-word");
      scoreValue.appendChild(wordSpan);
      scoreValue.append(".");
      popup.classList.add("is-visible");
      window.setTimeout(() => {
        popup.classList.remove("is-visible");
      }, 3e3);
    }
    // Pobiera token CSRF z ciasteczek Django do bezpiecznego POST-a.
    getCsrfToken() {
      const csrfCookie = document.cookie.split("; ").find((row) => row.startsWith("csrftoken="));
      return csrfCookie ? decodeURIComponent(csrfCookie.split("=")[1]) : "";
    }
    // Wysyła wynik gry do backendu dopiero po jej zakończeniu.
    // Nie wysyła nic, jeśli gracz tylko zmieniał trudność i nie zrobił żadnego ruchu.
    async submitGameResult() {
      if (!this.hasStarted || this.resultSubmitted) return;
      this.resultSubmitted = true;
      const attemptsUsed = this.isWon ? this.currentRow + 1 : this.rows;
      try {
        const response = await fetch("/api/leaderboard/submit/", {
          method: "POST",
          credentials: "same-origin",
          headers: {
            "Content-Type": "application/json",
            "X-CSRFToken": this.getCsrfToken()
          },
          body: JSON.stringify({
            won: this.isWon,
            attempts_used: attemptsUsed,
            max_attempts: this.rows,
            word_length: this.cols,
            target_word: this.targetWord
          })
        });
        if (!response.ok) {
          this.resultSubmitted = false;
          console.error("Nie uda\u0142o si\u0119 zapisa\u0107 wyniku gry");
          return;
        }
        const result = await response.json();
        this.showScorePopup(result.score);
        await refreshLeaderboard();
        this.updateNavbarPoints(result.points);
      } catch (error) {
        this.showScorePopup(0);
        this.resultSubmitted = false;
        console.error("B\u0142\u0105d podczas zapisywania wyniku gry:", error);
      }
    }
    // Wywoływany event listenerem po Enter. Obsługa zgadniętego słowa po poprawnym enterze
    makeGuess(guess) {
      if (this.isWon === true || this.isGameOver === true) {
        console.log("Game is already over");
        return;
      }
      if (guess.length !== this.cols) {
        console.log("Invalid word length");
        return;
      }
      for (let i = 0; i < this.cols; i++) {
        const letter = guess[i].toUpperCase();
        const currTile = this.board[this.currentRow][i];
        if (this.targetWord.includes(letter)) {
          if (this.targetWord[i] === letter) {
            currTile.value = "correct";
            this.updateVirtualKey(letter, "correct");
          } else {
            currTile.value = "misplaced";
            this.updateVirtualKey(letter, "misplaced");
          }
        } else {
          currTile.value = "wrong";
          this.updateVirtualKey(letter, "wrong");
        }
      }
      if (this.targetWord.toUpperCase() === guess.toUpperCase()) {
        this.isGameOver = true;
        this.isWon = true;
        void this.submitGameResult();
        return;
      }
      this.currentRow++;
      this.currentCol = 0;
      if (this.currentRow >= this.rows) {
        this.isGameOver = true;
        void this.submitGameResult();
        return;
      }
    }
    // Aktualizuje liczbę punktów w navbarze po każdej grze.
    updateNavbarPoints(points) {
      const pointsElement = document.getElementById("nav-user-points");
      if (!(pointsElement instanceof HTMLSpanElement)) return;
      pointsElement.textContent = `Points: ${points}`;
    }
    madeFirstGuess() {
      return this.currentRow > 0 && !this.isGameOver;
    }
    async forfeitGame() {
      if (!this.madeFirstGuess()) return;
      this.isGameOver = true;
      this.isWon = false;
      await this.submitGameResult();
    }
  };
  var currentRows = 6;
  var currentCols = 5;
  var game = null;
  function buildTargetWord(cols) {
    if (!wordsByLength) {
      throw new Error("S\u0142owa nie zosta\u0142y jeszcze za\u0142adowane");
    }
    const pool = wordsByLength[String(cols)];
    if (!pool?.length) {
      throw new Error(`Brak s\u0142\xF3w dla d\u0142ugo\u015Bci ${cols}`);
    }
    return pool[Math.floor(Math.random() * pool.length)].toUpperCase();
  }
  function resetVirtualKeyboard() {
    const keys = document.querySelectorAll("button[data-key]");
    keys.forEach((key) => {
      key.classList.remove("key--correct", "key--misplaced", "key--wrong");
    });
  }
  function setActiveDifficulty(button) {
    const wrapper = button.parentElement;
    if (!wrapper) return;
    const siblings = wrapper.querySelectorAll(".difficulty-btn");
    siblings.forEach((el) => el.classList.remove("is-active"));
    button.classList.add("is-active");
  }
  function startNewGame() {
    if (game) {
      game.destroyInputListeners();
    }
    game = new Game(buildTargetWord(currentCols), currentRows, currentCols);
    game.renderBoard();
    game.showStartOverlay();
    game.setupInputListeners();
    resetVirtualKeyboard();
  }
  async function refreshLeaderboard() {
    try {
      const response = await fetch("/api/leaderboard/data/", {
        method: "GET",
        credentials: "same-origin"
      });
      if (!response.ok) {
        console.error("Nie uda\u0142o si\u0119 od\u015Bwie\u017Cy\u0107 leaderboarda");
        return;
      }
      const data = await response.json();
      const tbody = document.querySelector(".leaderboard-simple__table tbody");
      if (!(tbody instanceof HTMLTableSectionElement)) return;
      tbody.innerHTML = "";
      if (!Array.isArray(data.leaders) || data.leaders.length === 0) {
        const emptyRow = document.createElement("tr");
        emptyRow.classList.add("leaderboard-empty");
        emptyRow.innerHTML = `<td colspan="3">No players on the leaderboard yet.</td>`;
        tbody.appendChild(emptyRow);
        return;
      }
      data.leaders.forEach(
        (player, index) => {
          const row = document.createElement("tr");
          if (player.is_current_user) {
            row.classList.add("current-user");
          }
          row.innerHTML = `
                    <td>#${index + 1}</td>
                    <td>${player.username}</td>
                    <td>${player.points}</td>
                `;
          tbody.appendChild(row);
        }
      );
    } catch (error) {
      console.error("B\u0142\u0105d podczas od\u015Bwie\u017Cania leaderboardu:", error);
    }
  }
  async function applyDifficultyChange(nextRows, nextCols, button) {
    if (!game) return;
    const rowsChanged = nextRows !== currentRows;
    const colsChanged = nextCols !== currentCols;
    if (!rowsChanged && !colsChanged) return;
    if (game.madeFirstGuess()) {
      const confirmed = window.confirm(
        "Changing difficulty after your first guess counts as a loss and gives 0 points. Continue?"
      );
      if (!confirmed) {
        return;
      }
      await game.forfeitGame();
    }
    currentRows = nextRows;
    currentCols = nextCols;
    setActiveDifficulty(button);
    startNewGame();
  }
  function setupDifficultyControls() {
    const rowButtons = document.querySelectorAll(".difficulty-btn[data-rows]");
    rowButtons.forEach((button) => {
      button.addEventListener("click", async () => {
        const value = Number(button.dataset.rows);
        if (Number.isNaN(value)) return;
        await applyDifficultyChange(value, currentCols, button);
      });
    });
    const colButtons = document.querySelectorAll(".difficulty-btn[data-cols]");
    colButtons.forEach((button) => {
      button.addEventListener("click", async () => {
        const value = Number(button.dataset.cols);
        if (Number.isNaN(value)) return;
        await applyDifficultyChange(currentRows, value, button);
      });
    });
  }
  function setupBeforeUnloadWarning() {
    window.addEventListener("beforeunload", (event) => {
      if (!game) return;
      const shouldWarn = game.madeFirstGuess();
      if (!shouldWarn) return;
      event.preventDefault();
      event.returnValue = "";
    });
  }
  async function initPage() {
    await loadWords();
    startNewGame();
  }
  void initPage();
  setupDifficultyControls();
  setupBeforeUnloadWarning();
  void refreshLeaderboard();
})();
//# sourceMappingURL=main.js.map
