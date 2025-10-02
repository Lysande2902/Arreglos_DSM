/**
 * EJERCICIO 9 - ALGORITMO A* PARA PATHFINDING EN LABERINTOS
 * Descripción: Implementa el algoritmo A* (A-star) para encontrar el camino más corto
 * en un laberinto.
 */
class Ejercicio9Service {
    /**
     * Algoritmo A* para pathfinding
     * @param {Array<Array<number>>} laberinto - Matriz del laberinto (0=libre, 1=pared, 2=inicio, 3=final)
     * @returns {Object} - Análisis completo de pathfinding
     */
    static ejecutar(laberinto) {
        const filas = laberinto.length;
        const columnas = laberinto[0].length;
        let inicio, final;

        // Encontrar inicio y final
        for (let i = 0; i < filas; i++) {
            for (let j = 0; j < columnas; j++) {
                if (laberinto[i][j] === 2) inicio = { y: i, x: j };
                if (laberinto[i][j] === 3) final = { y: i, x: j };
            }
        }

        if (!inicio || !final) {
            return { success: false, error: "Laberinto debe tener un punto de inicio (2) y un final (3)." };
        }

        const openSet = [];
        const closedSet = new Set();
        const nodos = Array.from({ length: filas }, () => Array(columnas).fill(null));

        // Nodo inicial
        nodos[inicio.y][inicio.x] = {
            y: inicio.y, x: inicio.x, g: 0,
            h: this.heuristica(inicio, final),
            f: this.heuristica(inicio, final),
            parent: null
        };
        openSet.push(nodos[inicio.y][inicio.x]);

        let nodosExplorados = 0;

        while (openSet.length > 0) {
            // Encontrar el nodo con el menor f en el openSet
            let nodoActual = openSet.reduce((min, nodo) => nodo.f < min.f ? nodo : min, openSet[0]);

            // Si llegamos al final, reconstruir el camino
            if (nodoActual.y === final.y && nodoActual.x === final.x) {
                const camino = [];
                let temp = nodoActual;
                while (temp) {
                    camino.push({ y: temp.y, x: temp.x });
                    temp = temp.parent;
                }
                return {
                    success: true,
                    camino: camino.reverse(),
                    nodosExplorados,
                    longitudCamino: camino.length
                };
            }

            // Mover nodo actual de openSet a closedSet
            openSet.splice(openSet.indexOf(nodoActual), 1);
            closedSet.add(`${nodoActual.y}-${nodoActual.x}`);
            nodosExplorados++;

            // Obtener vecinos
            const vecinos = this.getVecinos(nodoActual, filas, columnas);

            for (const vecinoPos of vecinos) {
                const { y, x } = vecinoPos;

                // Ignorar si es pared o ya está en closedSet
                if (laberinto[y][x] === 1 || closedSet.has(`${y}-${x}`)) {
                    continue;
                }

                const gTentativo = nodoActual.g + 1;

                let nodoVecino = nodos[y][x];
                let nuevoCamino = false;

                if (!nodoVecino) {
                    nodoVecino = { y, x };
                    nodos[y][x] = nodoVecino;
                    openSet.push(nodoVecino);
                    nuevoCamino = true;
                } else if (gTentativo < nodoVecino.g) {
                    nuevoCamino = true;
                }

                if (nuevoCamino) {
                    nodoVecino.parent = nodoActual;
                    nodoVecino.g = gTentativo;
                    nodoVecino.h = this.heuristica(vecinoPos, final);
                    nodoVecino.f = nodoVecino.g + nodoVecino.h;
                }
            }
        }

        // No se encontró camino
        return { success: false, error: "No se encontró un camino al final." };
    }

    // Heurística de Manhattan
    static heuristica(pos0, pos1) {
        return Math.abs(pos1.x - pos0.x) + Math.abs(pos1.y - pos0.y);
    }

    static getVecinos(nodo, filas, columnas) {
        const vecinos = [];
        const { y, x } = nodo;
        if (y > 0) vecinos.push({ y: y - 1, x });
        if (y < filas - 1) vecinos.push({ y: y + 1, x });
        if (x > 0) vecinos.push({ y, x: x - 1 });
        if (x < columnas - 1) vecinos.push({ y, x: x + 1 });
        return vecinos;
    }
}

function initExercise() {
    const container = document.getElementById('content');
    const mazeContainer = container.querySelector('#maze-container');
    const findPathBtn = container.querySelector('#find-path-btn');
    const mazeSelect = container.querySelector('#maze-select');
    const resultDiv = container.querySelector('#result-ex9');

    // 0=libre, 1=pared, 2=inicio, 3=final
    const MAZES = [
        { name: "Laberinto Clásico",
          grid: [
            [2, 0, 0, 1, 0, 0, 0, 0, 0, 0], [1, 1, 0, 1, 0, 1, 1, 1, 1, 0],
            [0, 0, 0, 1, 0, 0, 0, 0, 1, 0], [0, 1, 1, 1, 1, 1, 0, 1, 1, 0],
            [0, 0, 0, 0, 0, 1, 0, 0, 0, 0], [1, 1, 1, 1, 0, 1, 1, 1, 1, 0],
            [0, 0, 0, 1, 0, 0, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0, 0, 1, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0, 3]
        ]},
        { name: "Espacio Abierto",
          grid: [
            [2, 0, 0, 0, 0, 0, 0, 0, 0, 0], [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0, 3]
        ]},
        { name: "Camino Sinuoso",
          grid: [
            [2, 1, 0, 0, 0, 1, 0, 0, 0, 0], [0, 1, 0, 1, 0, 1, 0, 1, 1, 0],
            [0, 1, 0, 1, 0, 1, 0, 0, 0, 0], [0, 1, 0, 1, 0, 0, 0, 1, 0, 1],
            [0, 0, 0, 1, 1, 1, 1, 1, 0, 0], [1, 1, 0, 0, 0, 0, 0, 1, 1, 0],
            [0, 1, 1, 1, 1, 1, 0, 0, 0, 0], [0, 0, 0, 0, 0, 1, 1, 1, 1, 0],
            [1, 1, 1, 1, 0, 0, 0, 0, 0, 3]
        ]},
        { name: "Callejones sin Salida",
          grid: [
            [2, 0, 1, 0, 0, 0, 1, 0, 0, 0], [1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
            [0, 0, 0, 0, 1, 0, 0, 0, 1, 0], [0, 1, 1, 0, 1, 1, 1, 0, 1, 0],
            [0, 0, 1, 0, 0, 0, 1, 0, 1, 0], [1, 0, 1, 1, 1, 0, 1, 1, 1, 0],
            [0, 0, 0, 0, 1, 0, 0, 0, 0, 0], [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0, 3]
        ]}
    ];

    function renderMaze(mazeGrid, path = []) {
        mazeContainer.innerHTML = '';
        mazeContainer.style.gridTemplateColumns = `repeat(${mazeGrid[0].length}, 1fr)`;

        mazeGrid.forEach((row, y) => {
            row.forEach((cellType, x) => {
                const cell = document.createElement('div');
                cell.classList.add('maze-cell');
                if (cellType === 1) cell.classList.add('wall');
                if (cellType === 2) cell.classList.add('start');
                if (cellType === 3) cell.classList.add('end');

                // Marcar el camino
                if (path.some(p => p.y === y && p.x === x)) {
                    if (cellType !== 2 && cellType !== 3) {
                        cell.classList.add('path');
                    }
                }
                mazeContainer.appendChild(cell);
            });
        });
    }

    function handleFindPath() {
        const selectedIndex = mazeSelect.value;
        const selectedMaze = MAZES[selectedIndex].grid;

        // Limpiar el camino anterior antes de buscar uno nuevo
        renderMaze(selectedMaze);

        const result = Ejercicio9Service.ejecutar(selectedMaze);

        resultDiv.style.display = 'block';
        if (result.success) {
            renderMaze(selectedMaze, result.camino);
            resultDiv.innerHTML = `
                <h4>¡Camino Encontrado!</h4>
                <ul>
                    <li><strong>Longitud del camino:</strong> ${result.longitudCamino} pasos</li>
                    <li><strong>Nodos explorados:</strong> ${result.nodosExplorados}</li>
                </ul>
            `;
        } else {
            resultDiv.innerHTML = `<p class="error">${result.error}</p>`;
        }
    }

    // Event Listeners
    mazeSelect.addEventListener('change', handleFindPath);
    findPathBtn.addEventListener('click', handleFindPath);

    // Inicialización
    function initialize() {
        MAZES.forEach((maze, index) => {
            const option = document.createElement('option');
            option.value = index;
            option.textContent = maze.name;
            mazeSelect.appendChild(option);
        });
        // Render inicial del primer laberinto
        handleFindPath();
    }

    initialize();
}