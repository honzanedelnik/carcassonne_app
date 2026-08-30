// Stav aplikace
const GRID_SIZE = 5;
let currentRotation = 0; // 0, 90, 180, 270 stupňů
let selectedCell = null;
let boardState = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(null));

// Typy hran: 'M' = Město, 'C' = Cesta, 'L' = Louka
let currentTile = {
  edges: ['M', 'C', 'L', 'C'] // [Sever, Východ, Jih, Západ]
};

const boardEl = document.getElementById('board');
const tilePreviewEl = document.getElementById('tile-preview');
const rotateBtn = document.getElementById('rotate-btn');
const placeBtn = document.getElementById('place-btn');

// 1. Inicializace Mřížky
function initBoard() {
  boardEl.innerHTML = '';
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const cell = document.createElement('div');
      cell.classList.add('cell');
      cell.dataset.row = r;
      cell.dataset.col = c;

      // Startovní dílek uprostřed [2, 2]
      if (r === 2 && c === 2) {
        const startTile = { edges: ['M', 'C', 'L', 'C'] };
        boardState[r][c] = startTile;
        renderTileInCell(cell, startTile, 0);
        cell.dataset.occupied = "true";
      } else {
        cell.addEventListener('click', () => selectCell(cell));
      }

      boardEl.appendChild(cell);
    }
  }
  updatePreview();
}

// 2. Otáčení dílku
rotateBtn.addEventListener('click', () => {
  currentRotation = (currentRotation + 90) % 360;
  
  // Posun hran v poli o 1 doprava [S, V, J, Z] -> [Z, S, V, J]
  const lastEdge = currentTile.edges.pop();
  currentTile.edges.unshift(lastEdge);

  updatePreview();

  // Pokud je vybrané políčko, přepočítáme jeho platnost po otočení
  if (selectedCell) {
    validateAndStyleCell(selectedCell);
  }
});

// 3. Aktualizace náhledu
function updatePreview() {
  tilePreviewEl.style.transform = `rotate(${currentRotation}deg)`;
  document.getElementById('preview-text').innerText = currentTile.edges.join('-');
}

// 4. Výběr políčka na mřížce
function selectCell(cell) {
  if (cell.dataset.occupied === "true") return;

  if (selectedCell) {
    selectedCell.classList.remove('selected', 'valid', 'invalid');
  }

  selectedCell = cell;
  selectedCell.classList.add('selected');

  validateAndStyleCell(selectedCell);
}

// 5. Validace a vizuální zpětná vazba
function validateAndStyleCell(cell) {
  const r = parseInt(cell.dataset.row);
  const c = parseInt(cell.dataset.col);

  const isValid = isValidPlacement(r, c, currentTile);

  cell.classList.remove('valid', 'invalid');
  cell.classList.add(isValid ? 'valid' : 'invalid');

  placeBtn.disabled = !isValid;
}

// 6. LOGIKA VALIDACE (Pravidla Carcassonne)
function isValidPlacement(r, c, tile) {
  let hasNeighbor = false;

  // Sousedé: [deltaRow, deltaCol, mojeHranaIndex, sousedovaHranaIndex]
  // Indexy hran: 0 = Sever, 1 = Východ, 2 = Jih, 3 = Západ
  const neighbors = [
    [-1, 0, 0, 2], // Severní soused (porovnává můj Sever [0] s jeho Jihem [2])
    [0, 1, 1, 3],  // Východní soused (můj Východ [1] s jeho Západem [3])
    [1, 0, 2, 0],  // Jižní soused (můj Jih [2] s jeho Severem [0])
    [0, -1, 3, 1]  // Západní soused (můj Západ [3] s jeho Východem [1])
  ];

  for (const [dr, dc, myEdge, neighborEdge] of neighbors) {
    const nr = r + dr;
    const nc = c + dc;

    // Kontrola, zda soused leží uvnitř mřížky
    if (nr >= 0 && nr < GRID_SIZE && nc >= 0 && nc < GRID_SIZE) {
      const neighborTile = boardState[nr][nc];

      if (neighborTile) {
        hasNeighbor = true;
        // Pokud se hrany NESHODUJÍ, tah je neplatný!
        if (tile.edges[myEdge] !== neighborTile.edges[neighborEdge]) {
          return false;
        }
      }
    }
  }

  // Tah je platný pouze tehdy, pokud má alespoň jednoho souseda
  return hasNeighbor;
}

// 7. Položení dílku
placeBtn.addEventListener('click', () => {
  if (!selectedCell) return;

  const r = parseInt(selectedCell.dataset.row);
  const c = parseInt(selectedCell.dataset.col);

  // Uložení do stavové desky
  boardState[r][c] = { edges: [...currentTile.edges] };

  renderTileInCell(selectedCell, currentTile, currentRotation);
  selectedCell.dataset.occupied = "true";
  selectedCell.classList.remove('selected', 'valid', 'invalid');

  // Reset pro další tah
  selectedCell = null;
  placeBtn.disabled = true;
  currentRotation = 0;
  
  // Vygenerujeme novou náhodnou kartičku
  currentTile = { edges: generateRandomEdges() };
  updatePreview();
});

function renderTileInCell(cell, tile, rotation) {
  cell.innerHTML = `
    <div class="tile" style="transform: rotate(${rotation}deg);">
      ${tile.edges.join('-')}
    </div>
  `;
}

function generateRandomEdges() {
  const types = ['M', 'C', 'L'];
  return [0, 0, 0, 0].map(() => types[Math.floor(Math.random() * types.length)]);
}

// Spuštění
initBoard();
