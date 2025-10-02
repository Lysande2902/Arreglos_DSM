function initExercise() {
    const container = document.getElementById('content');

    // 1. Obtener elementos del DOM
    const gradesTableContainer = container.querySelector('#grades-table-container');
    const calculateBtn = container.querySelector('#calculate-grades-btn');
    const resultDiv = container.querySelector('#result-ex7');

    // 2. Declarar e inicializar la información
    const STUDENTS = [
        'Ana', 'Luis', 'Carlos', 'Maria', 'Sofia', 'Jorge', 'Laura', 'Pedro', 'Elena', 'Miguel',
        'Valeria', 'Diego', 'Camila', 'Javier', 'Isabella', 'Mateo', 'Lucia', 'Andres', 'Gabriela',
        'David', 'Renata', 'Emiliano', 'Ximena'
    ];
    const EXAMS = ['Parcial 1', 'Parcial 2', 'Parcial 3'];
    const GRADES = [
        [8.5, 9.0, 7.8], [6.5, 7.0, 6.8], [9.2, 9.5, 9.8], [7.0, 7.5, 8.0], [5.0, 6.5, 7.2],
        [10.0, 9.8, 9.9], [4.5, 5.0, 5.2], [8.8, 8.5, 9.1], [6.0, 6.2, 6.5], [7.8, 8.1, 7.5],
        [9.5, 9.0, 10.0], [5.8, 6.1, 5.5], [8.2, 7.9, 8.5], [7.1, 7.3, 7.0], [9.9, 10.0, 9.8],
        [3.0, 4.5, 5.0], [6.8, 7.2, 6.5], [8.9, 9.1, 8.7], [7.6, 7.8, 7.4], [5.5, 5.9, 6.3],
        [9.1, 8.8, 9.4], [4.0, 5.1, 3.8], [8.0, 8.3, 8.1]
    ];
    const PASSING_GRADE = 7.0;

    // 3. Función para mostrar la tabla de calificaciones inicial
    function displayGradesTable() {
        const table = document.createElement('table');
        const thead = table.createTHead();
        const headerRow = thead.insertRow();
        ['Alumno', ...EXAMS].forEach(headerText => {
            const th = document.createElement('th');
            th.textContent = headerText;
            headerRow.appendChild(th);
        });

        const tbody = table.createTBody();
        GRADES.forEach((studentGrades, studentIndex) => {
            const row = tbody.insertRow();
            const studentCell = row.insertCell();
            studentCell.textContent = STUDENTS[studentIndex];
            studentCell.style.fontWeight = '600';

            studentGrades.forEach(grade => {
                const cell = row.insertCell();
                cell.textContent = grade.toFixed(1);
                if (grade < PASSING_GRADE) {
                    cell.style.color = 'var(--error-color)';
                    cell.style.fontWeight = '600';
                }
            });
        });
        gradesTableContainer.innerHTML = '<h4>Tabla de Calificaciones</h4>';
        gradesTableContainer.appendChild(table);
    }

    // 4. Función principal para calcular y mostrar estadísticas
    function calculateStats() {
        // a) Calcular promedio de cada alumno
        const studentAverages = GRADES.map((grades, index) => {
            const sum = grades.reduce((acc, grade) => acc + grade, 0);
            return {
                name: STUDENTS[index],
                average: sum / grades.length
            };
        });

        // b) y c) Encontrar promedio más alto y más bajo
        const highestAverage = Math.max(...studentAverages.map(s => s.average));
        const lowestAverage = Math.min(...studentAverages.map(s => s.average));

        // d) Contar parciales reprobados
        let failedExamsCount = 0;
        GRADES.forEach(studentGrades => {
            studentGrades.forEach(grade => {
                if (grade < PASSING_GRADE) {
                    failedExamsCount++;
                }
            });
        });

        // e) Distribución de calificaciones finales
        const distribution = {
            '9.0 - 10.0': studentAverages.filter(s => s.average >= 9.0).length,
            '8.0 - 8.9': studentAverages.filter(s => s.average >= 8.0 && s.average < 9.0).length,
            '7.0 - 7.9': studentAverages.filter(s => s.average >= 7.0 && s.average < 8.0).length,
            '6.0 - 6.9': studentAverages.filter(s => s.average >= 6.0 && s.average < 7.0).length,
            '5.0 - 5.9': studentAverages.filter(s => s.average >= 5.0 && s.average < 6.0).length,
            '0.0 - 4.9': studentAverages.filter(s => s.average < 5.0).length,
        };

        // Mostrar resultados
        resultDiv.style.display = 'block';
        resultDiv.innerHTML = `
            <h4>Análisis de Calificaciones</h4>
            
            <h5>Promedio por Alumno:</h5>
            <ul>
                ${studentAverages.map(s => `<li><strong>${s.name}:</strong> ${s.average.toFixed(2)}</li>`).join('')}
            </ul>

            <h5>Estadísticas Generales:</h5>
            <ul>
                <li><strong>Promedio más Alto:</strong> ${highestAverage.toFixed(2)}</li>
                <li><strong>Promedio más Bajo:</strong> ${lowestAverage.toFixed(2)}</li>
                <li><strong>Total de Parciales Reprobados:</strong> ${failedExamsCount}</li>
            </ul>

            <h5>Distribución de Promedios Finales:</h5>
            <table>
                <thead>
                    <tr>
                        <th>Categoría</th>
                        <th>Nº de Alumnos</th>
                    </tr>
                </thead>
                <tbody>
                    ${Object.entries(distribution).map(([category, count]) => `
                        <tr>
                            <td>${category}</td>
                            <td>${count}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }

    // 5. Añadir evento al botón
    calculateBtn.addEventListener('click', calculateStats);

    // 6. Mostrar la tabla de calificaciones al cargar el ejercicio
    displayGradesTable();
}