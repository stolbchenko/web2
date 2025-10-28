<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Попадание точки в область</title>
    <link rel="stylesheet" href="${contextPath}/static/css/style.css">
</head>
<body>
<header>
    <h1>Веб-приложение: попадание точки в область</h1>
    <div class="footer">ФИО: Столбченко Илья Викторович · Группа: P3216 · Вариант: 321609</div>
    
</header>

<div class="grid">
    <div class="card">
        <form id="mainForm" action="${contextPath}/controller" method="post" accept-charset="UTF-8">
            <div class="row">
                <label for="x">X (-3 ... 3), число</label>
                <input type="text" id="x" name="x" placeholder="например, 1.5" autocomplete="off">
            </div>
            <div class="row">
                <span class="group-label">Y (кнопки)</span>
                <div id="y-buttons" class="controls" role="group" aria-label="Y buttons"></div>
                <input type="hidden" id="y" name="y">
            </div>
            <div class="row">
                <span class="group-label">R (checkbox)</span>
                <div id="r-checkboxes" class="controls"></div>
            </div>
            <input type="hidden" id="fromCanvas" name="fromCanvas" value="">
            <div class="row">
                <button class="btn" type="submit">Проверить</button>
                <button class="btn" type="button" id="clearBtn">Очистить таблицу</button>
            </div>
            <div id="errorBox" class="error"><#if error??>${error}</#if></div>
        </form>
    </div>
    <div class="card">
        <canvas id="plot" width="400" height="400"></canvas>
        <div class="footer">Клик по области при выбранном R добавит точку.</div>
    </div>
</div>

<div class="card" style="margin-top: 24px;">
    <h2>Результаты</h2>
    <table>
        <thead>
        <tr>
            <th>Время</th>
            <th>X</th>
            <th>Y</th>
            <th>R</th>
            <th>Попадание</th>
            <th>t, мс</th>
        </tr>
        </thead>
        <tbody>
        <#list results as r>
            <tr>
                <td>${r.timestamp}</td>
                <td>${r.x?c}</td>
                <td>${r.y?c}</td>
                <td>${r.r?c}</td>
                <td><#if r.hit>Да<#else>Нет</#if></td>
                <td>${r.processingTimeMs?c}</td>
            </tr>
        </#list>
        </tbody>
    </table>
</div>

<script>
    // Здесь больше нет дублирующей логики построения формы/канваса.
    // Вся функциональность вынесена в static/js/canvas.js и static/js/validation.js
</script>
<script src="${contextPath}/static/js/canvas.js"></script>
<script src="${contextPath}/static/js/validation.js"></script>
<script>
    window.__rows = [
        <#list results as r>
            { x: ${r.x}, y: ${r.y}, r: ${r.r}, hit: ${r.hit?c} }<#if r_has_next>,</#if>
        </#list>
    ];
    if (window.drawAxes) window.drawAxes(null);
    if (window.prefillFromResults) window.prefillFromResults(window.__rows);
    if (window.drawAllPoints) window.drawAllPoints();
    document.getElementById('clearBtn').addEventListener('click', () => {
        const f = document.createElement('form');
        f.method = 'post';
        f.action = 'controller?clear=1';
        document.body.appendChild(f);
        f.submit();
    });
</script>
<script>
    if (window.history && window.history.replaceState) {
        window.history.replaceState(null, "", "${contextPath}/");
    }
</script>
</body>
</html>


