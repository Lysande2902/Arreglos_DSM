function initExercise() {
    const container = document.getElementById('content');

    // 1. Obtener elementos del DOM
    const salesTableContainer = container.querySelector('#sales-table-container');
    const calculateBtn = container.querySelector('#calculate-sales-btn');
    const resultDiv = container.querySelector('#result-ex6');

    // a) Declarar e inicializar la información
    const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    
    const sales = [
        [150, 200, 180, 220, 250, 300, 120], [160, 210, 190, 230, 260, 310, 130],
        [170, 220, 200, 240, 270, 320, 140], [180, 230, 210, 250, 280, 330, 150],
        [190, 240, 220, 260, 290, 340, 160], [200, 250, 230, 270, 300, 350, 170],
        [210, 260, 240, 280, 310, 360, 180], [220, 270, 250, 290, 320, 370, 190],
        [230, 280, 260, 300, 330, 380, 200], [240, 290, 270, 310, 340, 390, 210],
        [250, 300, 280, 320, 350, 400, 220], [260, 310, 290, 330, 360, 410, 95] // Venta mínima en Diciembre/Domingo
    ];

    // Función para formatear números como moneda
    const formatCurrency = (value) => value.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });

    // Función para mostrar la tabla de ventas inicial
    function displaySalesTable() {
        const table = document.createElement('table');
        const thead = table.createTHead();
        const headerRow = thead.insertRow();
        ['Mes', ...DAYS].forEach(headerText => {
            const th = document.createElement('th');
            th.textContent = headerText;
            headerRow.appendChild(th);
        });

        const tbody = table.createTBody();
        sales.forEach((monthSales, monthIndex) => {
            const row = tbody.insertRow();
            const monthCell = row.insertCell();
            monthCell.textContent = MONTHS[monthIndex];
            monthCell.style.fontWeight = '600';

            monthSales.forEach(sale => {
                const cell = row.insertCell();
                cell.textContent = formatCurrency(sale);
            });
        });
        salesTableContainer.innerHTML = '<h4>Tabla de Ventas Anuales</h4>';
        salesTableContainer.appendChild(table);
    }

    // Función principal para calcular y mostrar estadísticas
    function calculateStats() {
        let minSale = Infinity;
        let maxSale = -Infinity;
        let minSaleInfo = {};
        let maxSaleInfo = {};
        let totalSale = 0;
        const salesPerDay = new Array(DAYS.length).fill(0);

        sales.forEach((monthSales, monthIndex) => {
            monthSales.forEach((sale, dayIndex) => {
                // b) y c) Encontrar venta mínima y máxima
                if (sale < minSale) {
                    minSale = sale;
                    minSaleInfo = { month: MONTHS[monthIndex], day: DAYS[dayIndex], value: sale };
                }
                if (sale > maxSale) {
                    maxSale = sale;
                    maxSaleInfo = { month: MONTHS[monthIndex], day: DAYS[dayIndex], value: sale };
                }
                // d) Calcular venta total
                totalSale += sale;
                // e) Sumar ventas por día
                salesPerDay[dayIndex] += sale;
            });
        });

        // Mostrar resultados
        resultDiv.style.display = 'block';
        resultDiv.innerHTML = `
            <h4>Resultados del Análisis</h4>
            <ul>
                <li>
                    <strong>Menor Venta:</strong> ${formatCurrency(minSaleInfo.value)} 
                    (ocurrió en ${minSaleInfo.month} el día ${minSaleInfo.day})
                </li>
                <li>
                    <strong>Mayor Venta:</strong> ${formatCurrency(maxSaleInfo.value)} 
                    (ocurrió en ${maxSaleInfo.month} el día ${maxSaleInfo.day})
                </li>
                <li>
                    <strong>Venta Total Anual:</strong> ${formatCurrency(totalSale)}
                </li>
            </ul>
            <h4>Venta Total por Día de la Semana</h4>
            <table>
                <thead>
                    <tr>${DAYS.map(day => `<th>${day}</th>`).join('')}</tr>
                </thead>
                <tbody>
                    <tr>${salesPerDay.map(total => `<td>${formatCurrency(total)}</td>`).join('')}</tr>
                </tbody>
            </table>
        `;
    }

    // Añadir evento al botón
    calculateBtn.addEventListener('click', calculateStats);

    // Mostrar la tabla de ventas al cargar el ejercicio
    displaySalesTable();
}