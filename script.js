// Stav aplikace
const GRID_SIZE = 5;
let currentRotation = 0; // 0, 90, 180, 270 stupňů
let selectedCell = null;

// Datová struktura aktuálně líznutého dílku (S, V, J, Z)
// Kde: 'C' = Cesta, 'M' = Město, 'L' = Louka
let currentTile = {
  edges: ['M', 'C', 'L', 'C'], // S: Město, V: Cesta, J: Louka, Z: Cesta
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
        renderTileInCell(cell, { edges: ['M', 'C', 'L', 'C'] }, 0);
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
    selectedCell.classList.remove('selected');
  }

  selectedCell = cell;
  selectedCell.classList.add('selected');
  placeBtn.disabled = false;
}

// 5. Položení dílku
placeBtn.addEventListener('click', () => {
  if (!selectedCell) return;

  renderTileInCell(selectedCell, currentTile, currentRotation);
  selectedCell.dataset.occupied = "true";
  selectedCell.classList.remove('selected');

  // Reset pro další tah
  selectedCell = null;
  placeBtn.disabled = true;
  currentRotation = 0;
  
  // Generování nového náhodného dílku pro dalšího hráče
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

// Spuštění hry
initBoard();
