/**
 * EJERCICIO 8 - SISTEMA DE RECOMENDACIONES CON FILTRADO COLABORATIVO
 * Descripción: Implementa un algoritmo de recomendación basado en similitud de usuarios
 * usando correlación de Pearson y k-nearest neighbors.
 * Lógica adaptada de la clase Ejercicio8Service.
 */
class Ejercicio8Service {
    static ejecutar(calificaciones, k = 3) {
        try {
            if (!Array.isArray(calificaciones) || calificaciones.length === 0) {
                throw new Error('Debe proporcionar una matriz de calificaciones válida');
            }
            const numColumnas = calificaciones[0].length;
            calificaciones.forEach((fila, index) => {
                if (!Array.isArray(fila) || fila.length !== numColumnas) {
                    throw new Error(`La fila ${index + 1} debe tener ${numColumnas} elementos`);
                }
            });
            const matriz = calificaciones.map((fila, i) =>
                fila.map((val, j) => {
                    const num = parseFloat(val);
                    if (isNaN(num) || num < 0 || num > 5) {
                        throw new Error(`Calificación en posición [${i+1},${j+1}] debe estar entre 0 y 5`);
                    }
                    return num;
                })
            );
            const numUsuarios = matriz.length;
            const numProductos = numColumnas;
            const similitudes = this.calcularSimilitudes(matriz);
            const recomendaciones = this.generarRecomendaciones(matriz, similitudes, k);
            const evaluacion = this.evaluar(matriz, similitudes, k); // Nueva evaluación
            const metricas = this.calcularMetricas(matriz, similitudes);
            const clusters = this.analizarClusters(similitudes, numUsuarios);
            const resultado = {
                matriz, similitudes, recomendaciones, metricas, clusters, evaluacion,
                estadisticas: {
                    usuarios: numUsuarios,
                    productos: numProductos,
                    densidad: this.calcularDensidad(matriz),
                    promedioGeneral: this.calcularPromedioGeneral(matriz),
                }
            };
            return { success: true, input: calificaciones, output: resultado };
        } catch (error) {
            return { success: false, error: error.message, input: calificaciones };
        }
    }

    /**
     * Calcula el promedio de calificación para cada usuario, ignorando los ceros.
     */
    static calcularPromediosPorUsuario(matriz) {
        return matriz.map(calificacionesUsuario => {
            const calificacionesReales = calificacionesUsuario.filter(c => c > 0);
            if (calificacionesReales.length === 0) return 0;
            const suma = calificacionesReales.reduce((a, b) => a + b, 0);
            return suma / calificacionesReales.length;
        });
    }

    static calcularSimilitudes(matriz) {
        const numUsuarios = matriz.length;
        const similitudes = [];
        for (let i = 0; i < numUsuarios; i++) {
            similitudes[i] = [];
            for (let j = 0; j < numUsuarios; j++) {
                if (i === j) similitudes[i][j] = 1.0;
                else similitudes[i][j] = this.correlacionPearson(matriz[i], matriz[j]);
            }
        }
        return similitudes;
    }

    static correlacionPearson(usuario1, usuario2) {
        const productosComunes = [];
        for (let i = 0; i < usuario1.length; i++) {
            if (usuario1[i] > 0 && usuario2[i] > 0) {
                productosComunes.push({ u1: usuario1[i], u2: usuario2[i] });
            }
        }
        if (productosComunes.length < 2) return 0;
        const n = productosComunes.length;
        const suma1 = productosComunes.reduce((s, p) => s + p.u1, 0);
        const suma2 = productosComunes.reduce((s, p) => s + p.u2, 0);
        const suma1Cuad = productosComunes.reduce((s, p) => s + p.u1 * p.u1, 0);
        const suma2Cuad = productosComunes.reduce((s, p) => s + p.u2 * p.u2, 0);
        const sumaProd = productosComunes.reduce((s, p) => s + p.u1 * p.u2, 0);
        const numerador = sumaProd - (suma1 * suma2 / n);
        const denominador = Math.sqrt((suma1Cuad - suma1 * suma1 / n) * (suma2Cuad - suma2 * suma2 / n));
        return denominador === 0 ? 0 : numerador / denominador;
    }

    static generarRecomendaciones(matriz, similitudes, k) {
        const recomendaciones = [];
        const promediosUsuario = this.calcularPromediosPorUsuario(matriz);
        for (let usuarioId = 0; usuarioId < matriz.length; usuarioId++) {
            const usuario = matriz[usuarioId];
            const recsUsuario = [];
            for (let productoId = 0; productoId < usuario.length; productoId++) {
                if (usuario[productoId] === 0) {
                    const prediccion = this.predecirCalificacion(matriz, similitudes, promediosUsuario, usuarioId, productoId, k);
                    if (prediccion > 0) {
                        recsUsuario.push({
                            producto: productoId,
                            calificacionPredicha: Math.round(prediccion * 100) / 100,
                        });
                    }
                }
            }
            recsUsuario.sort((a, b) => b.calificacionPredicha - a.calificacionPredicha);
            recomendaciones.push({
                usuario: usuarioId,
                recomendaciones: recsUsuario.slice(0, 5),
                usuariosSimilares: this.obtenerUsuariosSimilares(similitudes, usuarioId, k)
            });
        }
        return recomendaciones;
    }

    static predecirCalificacion(matriz, similitudes, promediosUsuario, usuarioId, productoId, k) {
        // Obtener k usuarios más similares que hayan calificado este producto
        const vecinosSimilares = [];
        for (let i = 0; i < matriz.length; i++) {
            if (i !== usuarioId && matriz[i][productoId] > 0) {
                vecinosSimilares.push({
                    usuario: i,
                    similitud: similitudes[usuarioId][i],
                    // Diferencia de la calificación del vecino respecto a su propio promedio
                    desviacion: matriz[i][productoId] - promediosUsuario[i]
                });
            }
        }

        // Ordenar por similitud y tomar los k mejores con similitud positiva
        vecinosSimilares.sort((a, b) => b.similitud - a.similitud);
        const topVecinos = vecinosSimilares.filter(v => v.similitud > 0).slice(0, k);

        if (topVecinos.length === 0) return 0;

        // Calcular suma ponderada de las desviaciones
        let numerador = 0;
        let denominador = 0;
        topVecinos.forEach(vecino => {
            numerador += vecino.similitud * vecino.desviacion;
            denominador += Math.abs(vecino.similitud);
        });

        const prediccionFinal = promediosUsuario[usuarioId] + (denominador === 0 ? 0 : numerador / denominador);
        // Asegurarse que la predicción esté en el rango [1, 5]
        return Math.max(1, Math.min(5, prediccionFinal));
    }

    static obtenerUsuariosSimilares(similitudes, usuarioId, k) {
        return similitudes[usuarioId]
            .map((sim, idx) => ({ usuario: idx, similitud: Math.round(sim * 100) / 100 }))
            .filter(u => u.usuario !== usuarioId)
            .sort((a, b) => b.similitud - a.similitud)
            .slice(0, k);
    }

    static calcularMetricas(matriz, similitudes) {
        const similitudesPlanas = similitudes.flat().filter(s => s !== 1.0);
        return {
            similitudPromedio: similitudesPlanas.reduce((a, b) => a + b, 0) / similitudesPlanas.length,
        };
    }

    static calcularDensidad(matriz) {
        const total = matriz.length * matriz[0].length;
        const calificados = matriz.flat().filter(val => val > 0).length;
        return Math.round((calificados / total) * 100) / 100;
    }

    static calcularPromedioGeneral(matriz) {
        const calificaciones = matriz.flat().filter(val => val > 0);
        if (calificaciones.length === 0) return 0;
        return Math.round((calificaciones.reduce((a, b) => a + b, 0) / calificaciones.length) * 100) / 100;
    }

    static analizarClusters(similitudes, numUsuarios) {
        const visitados = new Array(numUsuarios).fill(false);
        const clusters = [];
        const umbral = 0.3;
        for (let i = 0; i < numUsuarios; i++) {
            if (!visitados[i]) {
                const cluster = [i];
                visitados[i] = true;
                for (let j = i + 1; j < numUsuarios; j++) {
                    if (!visitados[j] && Math.abs(similitudes[i][j]) >= umbral) {
                        cluster.push(j);
                        visitados[j] = true;
                    }
                }
                if (cluster.length > 1) {
                    clusters.push({ id: clusters.length + 1, usuarios: cluster });
                }
            }
        }
        return clusters;
    }

    /**
     * Evalúa la precisión del modelo sobre el testSet.
     */
    static evaluar(matriz, similitudes, k) {
        const prediccionesVsReales = [];
        const promediosUsuario = this.calcularPromediosPorUsuario(matriz);
        matriz.forEach((fila, u) => fila.forEach((r, i) => {
            const predicha = this.predecirCalificacion(matriz, similitudes, promediosUsuario, u, i, k);
            if (predicha > 0) {
                prediccionesVsReales.push({ real: r, predicha });
            }
        }));

        if (prediccionesVsReales.length === 0) return { mae: -1, rmse: -1 };

        const sumAbsError = prediccionesVsReales.reduce((sum, p) => sum + Math.abs(p.real - p.predicha), 0);
        const mae = sumAbsError / prediccionesVsReales.length;
        const sumSqError = prediccionesVsReales.reduce((sum, p) => sum + Math.pow(p.real - p.predicha, 2), 0);
        const rmse = Math.sqrt(sumSqError / prediccionesVsReales.length);
        return { mae, rmse };
    }
}

function initExercise() {
    const container = document.getElementById('content');

    // --- DOM Elements ---
    const userSelect = container.querySelector('#target-user-select');
    const kInput = container.querySelector('#k-neighbors-input');
    const recommendBtn = container.querySelector('#recommend-btn');
    const resultDiv = container.querySelector('#result-ex8');
    const ratingsTableContainer = container.querySelector('#ratings-table-container');
    const debugDiv = container.querySelector('#debug-info');

    // --- Datos ---
    const USERS = ['Ana', 'Luis', 'Carlos', 'Maria', 'Sofia', 'Jorge'];
    const MOVIES = ['Pelicula A', 'Pelicula B', 'Pelicula C', 'Pelicula D', 'Pelicula E', 'Pelicula F'];
    const RATINGS = [
        [5, 3, 4, 4, 0, 2], [3, 1, 2, 3, 3, 0], [4, 3, 4, 0, 5, 3],
        [3, 3, 1, 5, 4, 0], [0, 5, 5, 2, 1, 4], [1, 0, 1, 2, 3, 5]
    ];

    // --- Función para mostrar la tabla de calificaciones original ---
    function displayRatingsTable() {
        const table = document.createElement('table');
        const thead = table.createTHead();
        const headerRow = thead.insertRow();
        ['Usuario', ...MOVIES].forEach(headerText => {
            const th = document.createElement('th');
            th.textContent = headerText;
            headerRow.appendChild(th);
        });

        const tbody = table.createTBody();
        RATINGS.forEach((userRatings, userIndex) => {
            const row = tbody.insertRow();
            const userCell = row.insertCell();
            userCell.textContent = USERS[userIndex];
            userCell.style.fontWeight = '600';

            userRatings.forEach(rating => {
                const cell = row.insertCell();
                cell.textContent = rating > 0 ? rating : '-';
                cell.style.color = rating === 0 ? 'var(--text-muted-color)' : 'var(--text-color)';
            });
        });
        ratingsTableContainer.innerHTML = '<h4>Matriz de Calificaciones Original (0 = No calificado)</h4>';
        ratingsTableContainer.appendChild(table);
    }

    // --- Handler Principal ---
    function handleRecommendation() {
        const targetUserIndex = parseInt(userSelect.value, 10);
        const k = parseInt(kInput.value, 10);

        if (isNaN(targetUserIndex) || isNaN(k) || k < 1) {
            resultDiv.innerHTML = '<p class="error">Por favor, selecciona un usuario y un valor válido para k (vecinos).</p>';
            return;
        }

        // Ejecutar el servicio de recomendación
        const result = Ejercicio8Service.ejecutar(RATINGS, k);

        if (!result.success) {
            resultDiv.innerHTML = `<p class="error">Error en el cálculo: ${result.error}</p>`;
            return;
        }

        // Mostrar los resultados
        displayResults(targetUserIndex, result.output);
    }

    // --- Función de Visualización ---
    function displayResults(targetUserIndex, data) {
        resultDiv.style.display = 'block';
        debugDiv.style.display = 'block';

        const userData = data.recomendaciones.find(r => r.usuario === targetUserIndex);

        // Recomendaciones para el usuario seleccionado
        if (userData && userData.recomendaciones.length > 0) {
            resultDiv.innerHTML = `
                <h4>Recomendaciones para ${USERS[targetUserIndex]} (k=${kInput.value})</h4>
                <ul>
                    ${userData.recomendaciones.map(rec => `
                        <li>
                            <strong>${MOVIES[rec.producto]}</strong> - Calificación predicha: ${rec.calificacionPredicha.toFixed(2)}
                        </li>
                    `).join('')}
                </ul>
                <h5>Vecinos más similares:</h5>
                <ul>
                    ${userData.usuariosSimilares.map(n => `
                        <li>
                            ${USERS[n.usuario]} (Similitud: ${n.similitud.toFixed(3)})
                        </li>
                    `).join('')}
                </ul>
            `;
        } else {
            resultDiv.innerHTML = `<h4>No hay nuevas recomendaciones para ${USERS[targetUserIndex]}</h4><p>Es posible que los vecinos no hayan calificado las películas que este usuario no ha visto.</p>`;
        }

        // Información de depuración y métricas del sistema
        debugDiv.innerHTML = `
            <h5>Estadísticas Generales del Sistema</h5>
            <ul>
                <li><strong>Usuarios:</strong> ${data.estadisticas.usuarios}</li>
                <li><strong>Películas:</strong> ${data.estadisticas.productos}</li>
                <li><strong>Densidad de la Matriz:</strong> ${(data.estadisticas.densidad * 100).toFixed(1)}%</li>
                <li><strong>Calificación Promedio General:</strong> ${data.estadisticas.promedioGeneral.toFixed(2)}</li>
                <li><strong>Similitud Promedio (entre todos):</strong> ${data.metricas.similitudPromedio.toFixed(3)}</li>
            </ul>

            <h5>Clusters de Usuarios (Grupos con gustos similares)</h5>
            ${data.clusters.length > 0 ? `
                <ul>
                    ${data.clusters.map(c => `
                        <li>
                            <strong>Cluster ${c.id}:</strong> { ${c.usuarios.map(u => USERS[u]).join(', ')} }
                        </li>
                    `).join('')}
                </ul>
            ` : '<p>No se formaron clusters con el umbral actual.</p>'}

            <h5>Métricas de Precisión del Modelo (evaluado en ${data.estadisticas.testCount} calificaciones de prueba)</h5>
            <ul>
                <li><strong>Error Absoluto Medio (MAE):</strong> ${data.evaluacion.mae.toFixed(3)}</li>
                <li><strong>Raíz del Error Cuadrático Medio (RMSE):</strong> ${data.evaluacion.rmse.toFixed(3)}</li>
            </ul>
            <p style="font-size: 0.8rem; color: var(--text-muted-color);">MAE/RMSE miden el error promedio de predicción. Valores más bajos indican mayor precisión.</p>
        `;
    }

    // --- Inicialización ---
    function initialize() {
        // Llenar el dropdown de usuarios
        USERS.forEach((user, index) => {
            const option = document.createElement('option');
            option.value = index;
            option.textContent = user;
            userSelect.appendChild(option);
        });

        // Añadir evento al botón
        recommendBtn.addEventListener('click', handleRecommendation);

        // Mostrar la tabla de calificaciones original
        displayRatingsTable();

        // Ejecución inicial
        handleRecommendation();
    }

    initialize();
}