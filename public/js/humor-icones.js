/* Ícones SVG de humor para telas com scripts clássicos (sem emojis). */
(function () {
    "use strict";
    var FACES = {
        Tranquila: '<path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
        Cansada: '<path d="M7.5 10h3M13.5 10h3M9 15.5h6"/>',
        Ansiosa: '<path d="M7.5 8.5 10 9M16.5 8.5 14 9M8 15.5q2-2 4 0t4 0M9 11h.01M15 11h.01"/>',
        Triste: '<path d="M8 16s1.5-2 4-2 4 2 4 2M9 9h.01M15 9h.01"/>',
        Feliz: '<path d="M8 13h8a4 4 0 0 1-8 0zM9 9h.01M15 9h.01"/>'
    };
    var NOTA = '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>';

    window.iconeHumor = function (nome) {
        var corpo = FACES[nome];
        var rosto = corpo ? '<circle cx="12" cy="12" r="10"/>' + corpo : NOTA;
        return '<svg class="icone humor-icone" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + rosto + "</svg>";
    };
})();
