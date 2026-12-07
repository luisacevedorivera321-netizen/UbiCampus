// Inicialización de Firebase
const firebaseConfig = {
    apiKey: "AIzaSyBjIhSawNRtFP89wJdyqN2klRUOc1ovSOk",
    authDomain: "ubicampus-53d05.firebaseapp.com",
    databaseURL: "https://ubicampus-53d05-default-rtdb.firebaseio.com",
    projectId: "ubicampus-53d05",
    storageBucket: "ubicampus-53d05.firebasestorage.app",
    messagingSenderId: "1080685186655",
    appId: "1:1080685186655:web:314f1368af0335928895ea",
    measurementId: "G-ZJR3KCNBQ2"
};

if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
const db = firebase.database();
const reportsRef = db.ref('reports');

// Bloqueador de malas palabras, vulgaridades y temas censurados
function contieneLenguajeInapropiado(texto) {
    if (!texto) return false;

    const limpio = texto
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[@4]/g, "a")
        .replace(/3/g, "e")
        .replace(/[1!|]/g, "i")
        .replace(/0/g, "o")
        .replace(/[$5]/g, "s")
        .replace(/[7+]/g, "t");

    const palabras = limpio.split(/[^a-zñ]+/).filter(Boolean);

    const palabrasProhibidas = [
        // Anatomía sexual y nombres vulgares
        "pene", "penes", "vagina", "vaginas", "vulva", "mrd", "mrd4", "mr", "mda", "mamon", 
        "verga", "vergas", "vergazo", "pinga", "pingas", "pingon", "p1ng0n", "ping0n",
        "pija", "pijas", "poronga", "polla", "pollas", "falo", "tucachero", "tu kchero", "tu cachero",
        "testiculo", "testiculos", "escroto", "huevos", "guevos",
        "panocha", "chocho", "chocha", "cuca", "papaya", "chucha",
        "culo", "culos", "culon", "culona", "ano", "ojete", "orto",
        "teta", "tetas", "teton", "tetona", "chichi", "chichis", "pezon", "pezones",
        // Groserías, insultos y jerga ofensiva
        "puta", "putas", "puto", "putos", "putita", "putito", "putear", "prostituta", "prostituto",
        "mierda", "mierdas", "mierdero", "cagar", "cagada", "cagado", "cagon",
        "carajo", "carajos", "joder", "jodido", "jodida", "coño", "cojones",
        "conchatumadre", "conchesumadre", "conchadetumadre", "ctm", "csm",
        "conchudo", "conchuda", "reconcha", "reconchatumadre",
        "huevon", "huevona", "huevones", "huevada", "huevadas", "webon", "webona", "weon", "weona", "webada",
        "pendejo", "pendeja", "pendejos", "pendejada",
        "imbecil", "imbeciles", "idiota", "idiotas", "estupido", "estupida", "estupidos",
        "tarado", "tarada", "retrasado", "retrasada", "mongol", "mongolo", "mongola",
        "malparido", "malparida", "bastardo", "bastarda", "hijodeputa", "hdp", "hijoepu",
        "zorra", "zorras", "perra", "perras", "maricon", "marica", "maricones", "cabro", "cabros", "rosca", "rosquete",
        "mamar", "mamada", "mamadas", "chupala", "chupapija", "chupapinga", "pajero", "pajera", "paja",
        "cachar", "kchar", "cachero", "follar", "follada", "cogiendo",
        // Contenido explícito, violencia y sustancias
        "porno", "pornografia", "xxx", "sexo", "sexual", "erotico", "orgasmo", "masturbar", "masturbacion",
        "violar", "violacion", "violador", "pedofilo", "pedofilia",
        "matar", "asesinar", "suicidio", "suicidar", "droga", "drogas", "cocaina", "marihuana", "pasta"
    ];

    for (const palabra of palabras) {
        const sinRepeticiones = palabra.replace(/(.)\1+/g, "$1");
        if (palabrasProhibidas.includes(palabra) || palabrasProhibidas.includes(sinRepeticiones)) {
            return true;
        }
    }

    const sinEspacios = limpio.replace(/[^a-zñ]/g, "").replace(/(.)\1+/g, "$1");
    const frasesProhibidas = [
        "conchatumadre", "conchesumadre", "hijodeputa", "hijoputa",
        "chupapinga", "chupapija", "mamahuevo", "maguevo", "vetealamierda", "pornografia"
    ];

    return frasesProhibidas.some(frase => sinEspacios.includes(frase));
}

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const btnLoginSubmit = document.getElementById('btn-login-submit');
    const loginContainer = document.getElementById('login-container');
    const appContainer = document.getElementById('app-container');
    const loadingOverlay = document.getElementById('loading-overlay');
    const logoutBtn = document.getElementById('logout-btn');
    const searchInput = document.getElementById('search-input');

    // Elementos del Modal de Reporte
    const modalReport = document.getElementById('modal-report');
    const modalReportTitle = document.getElementById('modal-report-title');
    const btnOpenReportFound = document.getElementById('btn-open-report-found');
    const btnOpenReportLost = document.getElementById('btn-open-report-lost');
    const closeReportModal = document.getElementById('close-report-modal');
    const formReportItem = document.getElementById('form-report-item');
    const itemTypeVal = document.getElementById('item-type-val');
    const labelItemLocation = document.getElementById('label-item-location');
    const inputItemLocation = document.getElementById('item-location');
    const labelItemDesc = document.getElementById('label-item-desc');
    const inputItemDesc = document.getElementById('item-desc');
    const securityBoxTitleText = document.getElementById('security-box-title-text');
    const labelItemSecurity = document.getElementById('label-item-security');
    const inputItemSecurity = document.getElementById('item-security-input');
    const securityBoxHelp = document.getElementById('security-box-help');

    const mapPickerBanner = document.getElementById('map-picker-banner');
    const cancelPickerBtn = document.getElementById('cancel-picker-btn');

    // Elementos del Modal de Reclamo / Hallazgo
    const modalClaim = document.getElementById('modal-claim');
    const modalClaimTitle = document.getElementById('modal-claim-title');
    const closeClaimModal = document.getElementById('close-claim-modal');
    const formClaimItem = document.getElementById('form-claim-item');
    const claimReportId = document.getElementById('claim-report-id');
    const claimActionMode = document.getElementById('claim-action-mode');
    const claimItemName = document.getElementById('claim-item-name');
    const claimBadgeText = document.getElementById('claim-badge-text');
    const claimQuestionText = document.getElementById('claim-question-text');
    const labelClaimAnswer = document.getElementById('label-claim-answer');
    const inputClaimAnswer = document.getElementById('claim-user-answer');
    const labelClaimContact = document.getElementById('label-claim-contact');
    const inputClaimContact = document.getElementById('claim-user-contact');
    const btnClaimSubmit = document.getElementById('btn-claim-submit');

    const filterChips = document.querySelectorAll('.filter-chip');
    let map = null;
    let markersMap = new Map();
    let isPickingLocation = false;
    let pendingReportData = null;
    let currentFilter = 'all';
    let searchQuery = '';

    // Dimensiones virtuales del plano de AutoCAD
    const bounds = [[0, 0], [1419, 2482]];

    let reports = [];
    let currentUser = JSON.parse(localStorage.getItem('ubi_session')) || null;

    reportsRef.on('value', (snapshot) => {
        const data = snapshot.val();
        reports = [];
        if (data) {
            Object.keys(data).forEach(key => {
                reports.push(data[key]);
            });
        }
        actualizarMapaYContadores();
    });

    if (currentUser) {
        cargarPerfilUI(currentUser);
        loginContainer.classList.add('hidden');
        appContainer.classList.remove('hidden');
        initMap();
    }

    function procesarAcceso() {
        const nombreVal = (document.getElementById('nombre')?.value || '').trim();
        const apellidosVal = (document.getElementById('apellidos')?.value || '').trim();
        const codigoVal = (document.getElementById('codigo')?.value || '').trim();

        if (!nombreVal || !apellidosVal || !codigoVal) {
            alert("Por favor, completa todos los campos del formulario.");
            return;
        }

        if (contieneLenguajeInapropiado(nombreVal) || contieneLenguajeInapropiado(apellidosVal)) {
            alert("Por favor, ingresa nombres y apellidos adecuados. No se permite lenguaje ofensivo.");
            return;
        }

        currentUser = { nombre: nombreVal, apellidos: apellidosVal, codigo: codigoVal };
        localStorage.setItem('ubi_session', JSON.stringify(currentUser));

        if (loadingOverlay) loadingOverlay.classList.remove('hidden');

        setTimeout(() => {
            cargarPerfilUI(currentUser);
            if (loadingOverlay) loadingOverlay.classList.add('hidden');
            if (loginContainer) loginContainer.classList.add('hidden');
            if (appContainer) appContainer.classList.remove('hidden');
            initMap();
        }, 800);
    }

    function cargarPerfilUI(user) {
        const init1 = user.nombre.charAt(0) || 'U';
        const init2 = user.apellidos.charAt(0) || 'C';

        document.getElementById('display-name').textContent = `${user.nombre} ${user.apellidos}`;
        document.getElementById('display-code').textContent = `Cód: ${user.codigo}`;
        document.getElementById('welcome-message').textContent = `¡Hola, ${user.nombre}!`;
        document.getElementById('profile-avatar').textContent = (init1 + init2).toUpperCase();
    }

    if (btnLoginSubmit) btnLoginSubmit.addEventListener('click', procesarAcceso);
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            procesarAcceso();
        });
    }

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value.toLowerCase().trim();
            actualizarMapaYContadores();
        });
    }

    function initMap() {
        if (map) {
            actualizarMapaYContadores();
            return;
        }

        map = L.map('map', {
            crs: L.CRS.Simple,
            maxBounds: bounds,
            maxBoundsViscosity: 0.7,
            attributionControl: false
        });

        L.imageOverlay('plano-ucv.jpg', bounds).addTo(map);

        map.on('click', (e) => {
            if (!isPickingLocation || !pendingReportData) return;

            const reportId = Date.now();
            const newReport = {
                id: reportId,
                ...pendingReportData,
                lat: Math.round(e.latlng.lat),
                lng: Math.round(e.latlng.lng),
                status: 'active',
                pin: null,
                claimContact: null,
                claimAnswer: null,
                claimUserCode: null,
                userCode: currentUser.codigo,
                userName: `${currentUser.nombre} ${currentUser.apellidos}`,
                date: new Date().toLocaleDateString('es-PE', { hour: '2-digit', minute: '2-digit' })
            };

            reportsRef.child(reportId).set(newReport);

            desactivarModoPicker();
            alert('¡Reporte publicado con éxito en la nube!');
        });

        setTimeout(() => {
            if (map) {
                map.invalidateSize();
                const minZoomCalc = map.getBoundsZoom(bounds, true);
                map.setMinZoom(minZoomCalc - 1);
                map.setMaxZoom(minZoomCalc + 4);
                map.fitBounds(bounds);
            }
            actualizarMapaYContadores();
        }, 300);
    }

    function actualizarMapaYContadores() {
        if (!map) return;
        markersMap.forEach(marker => map.removeLayer(marker));
        markersMap.clear();

        const activeReports = reports.filter(r => r.status !== 'claimed');
        let filtered = activeReports;

        if (currentFilter === 'lost' || currentFilter === 'found') {
            filtered = activeReports.filter(r => r.type === currentFilter && r.status === 'active');
        } else if (currentFilter === 'verifying') {
            filtered = activeReports.filter(r => r.status === 'verifying' || r.status === 'approved');
        }

        if (searchQuery) {
            filtered = filtered.filter(r =>
                (r.title || '').toLowerCase().includes(searchQuery) ||
                (r.location || '').toLowerCase().includes(searchQuery) ||
                (r.category || '').toLowerCase().includes(searchQuery)
            );
        }

        filtered.forEach(item => addMarkerToMap(item));

        const countLostNum = activeReports.filter(r => r.type === 'lost' && r.status === 'active').length;
        const countFoundNum = activeReports.filter(r => r.type === 'found' && r.status === 'active').length;

        document.getElementById('count-lost').textContent = countLostNum;
        document.getElementById('count-found').textContent = countFoundNum;
    }

    function addMarkerToMap(item) {
        const isLost = item.type === 'lost';
        let iconColor = isLost ? '#ef4444' : '#10b981';
        let statusBadge = isLost ? 'BUSCADO' : 'HALLADO';

        if (item.status === 'verifying' || item.status === 'approved') {
            iconColor = '#f59e0b';
            statusBadge = item.status === 'approved' ? 'EN DEVOLUCIÓN' : 'EN VERIFICACIÓN';
        }

        const marker = L.marker([item.lat, item.lng], {
            icon: L.divIcon({
                className: 'custom-pin',
                html: `<div class="pin-dot" style="background-color: ${iconColor};"></div>`,
                iconSize: [22, 22],
                iconAnchor: [11, 11]
            })
        }).addTo(map);

        let actionButtonHTML = '';
        const isOwner = currentUser && currentUser.codigo === item.userCode;
        const isClaimer = currentUser && currentUser.codigo === item.claimUserCode;

        if (item.status === 'verifying') {
            if (isLost) {
                // FLUJO OBJETO PERDIDO (A = Dueño, B = Quien lo encontró)
                if (!item.claimAnswer) {
                    // Paso 2: B envió su pregunta y espera que A responda
                    if (isOwner) {
                        actionButtonHTML = `
                            <div class="popup-box-answer">
                                <p style="font-size: 11px; font-weight: 700; color: #fbbf24; margin-bottom:2px;">¡Alguien encontró un objeto similar!</p>
                                <p style="font-size: 12px; color: #f8fafc;">Responde su pregunta para confirmar que es el tuyo.</p>
                            </div>
                            <button onclick="responderPreguntaHallazgo(${item.id})" class="popup-btn primary" style="margin-bottom:6px;">Responder Pregunta</button>
                            <button onclick="rechazarReclamo(${item.id})" class="popup-btn danger">No es el mío</button>
                        `;
                    } else if (isClaimer) {
                        actionButtonHTML = `<p style="font-size:11.5px; color: #fbbf24; font-weight:600; text-align:center;">Enviaste tu pregunta al dueño. Esperando respuesta...</p>`;
                    } else {
                        actionButtonHTML = `<p style="font-size:11.5px; color: #94a3b8; font-weight:500; text-align:center;">Otro estudiante reportó haberlo encontrado.</p>`;
                    }
                } else {
                    // Paso 3: A respondió la pregunta y B valida la respuesta
                    if (isClaimer) {
                        actionButtonHTML = `
                            <div class="popup-box-answer">
                                <p style="font-size: 11px; font-weight: 700; color: #fbbf24; margin-bottom:2px;">Respuesta del dueño:</p>
                                <p style="font-size: 13px; color: #f8fafc; font-style: italic; margin-bottom:4px;">"${item.claimAnswer}"</p>
                                <p style="font-size: 11px; color: #cbd5e1;">WhatsApp: ${item.ownerContact || 'Registrado'}</p>
                            </div>
                            <button onclick="aprobarReclamo(${item.id})" class="popup-btn success">Confirmar Dueño y Generar PIN</button>
                            <button onclick="rechazarReclamo(${item.id})" class="popup-btn danger">Rechazar</button>
                        `;
                    } else if (isOwner) {
                        actionButtonHTML = `<p style="font-size:11.5px; color: #fbbf24; font-weight:600; text-align:center;">Enviaste tu respuesta. Esperando confirmación...</p>`;
                    } else {
                        actionButtonHTML = `<p style="font-size:11.5px; color: #94a3b8; font-weight:500; text-align:center;">En proceso de validación de propiedad.</p>`;
                    }
                }
            } else {
                // FLUJO OBJETO ENCONTRADO (A = Quien lo encontró, B = Dueño que reclama)
                if (isOwner) {
                    actionButtonHTML = `
                        <div class="popup-box-answer">
                            <p style="font-size: 11px; font-weight: 700; color: #fbbf24; margin-bottom:2px;">Respuesta recibida:</p>
                            <p style="font-size: 13px; color: #f8fafc; font-style: italic; margin-bottom:4px;">"${item.claimAnswer}"</p>
                            <p style="font-size: 11px; color: #cbd5e1;">WhatsApp: ${item.claimContact}</p>
                        </div>
                        <button onclick="aprobarReclamo(${item.id})" class="popup-btn success">Aprobar y Generar PIN</button>
                        <button onclick="rechazarReclamo(${item.id})" class="popup-btn danger">Rechazar</button>
                    `;
                } else if (isClaimer) {
                    actionButtonHTML = `<p style="font-size:11.5px; color: #fbbf24; font-weight:600; text-align:center;">Enviaste tu respuesta. Esperando aprobación...</p>`;
                } else {
                    actionButtonHTML = `<p style="font-size:11.5px; color: #94a3b8; font-weight:500; text-align:center;">Otro estudiante está reclamando este objeto.</p>`;
                }
            }
        } else if (item.status === 'approved') {
            if (isLost) {
                // Paso 4 en Objeto Perdido: B tiene el objeto y pide el PIN a A al entregarlo
                if (isClaimer) {
                    actionButtonHTML = `
                        <p style="font-size:11.5px; color: #cbd5e1; margin-bottom:8px;">Contacta al dueño (${item.ownerContact || ''}) y pídele su PIN al entregarlo:</p>
                        <button onclick="confirmarEntregaPin(${item.id})" class="popup-btn warning">Finalizar (Ingresar PIN)</button>
                    `;
                } else if (isOwner) {
                    actionButtonHTML = `<p style="font-size:11.5px; color: #34d399; font-weight:600; text-align:center;">¡Validado! Tu PIN de entrega es: <b>${item.pin}</b><br><span style="font-weight:400; color:#cbd5e1;">Entrégalo solo al recibir tu objeto.</span></p>`;
                } else {
                    actionButtonHTML = `<p style="font-size:11.5px; color: #94a3b8; font-weight:500; text-align:center;">Este objeto ya está en proceso de entrega.</p>`;
                }
            } else {
                // Paso final en Objeto Encontrado
                if (isOwner) {
                    actionButtonHTML = `
                        <p style="font-size:11.5px; color: #cbd5e1; margin-bottom:8px;">Contacta al dueño (${item.claimContact}) y dale su PIN: <b>${item.pin}</b></p>
                        <button onclick="confirmarEntregaPin(${item.id})" class="popup-btn warning">Finalizar (Ingresar PIN)</button>
                    `;
                } else if (isClaimer) {
                    actionButtonHTML = `<p style="font-size:11.5px; color: #34d399; font-weight:600; text-align:center;">¡Reclamo Aprobado! El publicador te contactará pronto.</p>`;
                } else {
                    actionButtonHTML = `<p style="font-size:11.5px; color: #94a3b8; font-weight:500; text-align:center;">Este objeto ya tiene un reclamo aprobado.</p>`;
                }
            }
        } else {
            if (!isOwner) {
                if (isLost) {
                    actionButtonHTML = `
                        <button onclick="solicitarReclamo(${item.id})" class="popup-btn success" style="margin-bottom:0;">¡Lo encontré! Avisar al dueño</button>`;
                } else {
                    actionButtonHTML = `
                        <button onclick="solicitarReclamo(${item.id})" class="popup-btn primary">Solicitar Reclamo</button>`;
                }
            } else {
                actionButtonHTML = `
                    <p style="font-size:11px; color: #94a3b8; text-align:center; font-style:italic; margin-bottom:8px;">Tú publicaste este reporte.</p>
                    <button onclick="eliminarReporte(${item.id})" class="popup-btn danger">Eliminar Reporte</button>
                `;
            }
        }

        const descHTML = item.desc
            ? `<p style="font-size: 11.5px; color: #94a3b8; margin: 4px 0 6px 0;">${item.desc}</p>`
            : '';

        marker.bindPopup(`
            <div class="popup-card">
                <span class="popup-badge" style="background-color: ${iconColor};">${statusBadge}</span>
                <h4 class="popup-title">${item.title}</h4>
                <p class="popup-loc">${item.location}</p>
                ${descHTML}
                <p class="popup-author">Por: ${item.userName}</p>
                ${actionButtonHTML}
            </div>
        `);
        markersMap.set(item.id, marker);
    }

    // Abre el modal para reclamar objeto encontrado o para que B formule pregunta sobre objeto perdido
    window.solicitarReclamo = function(id) {
        const item = reports.find(r => r.id === id);
        if (!item) return;
        claimReportId.value = item.id;
        inputClaimAnswer.value = '';
        inputClaimContact.value = '';

        if (item.type === 'lost') {
            claimActionMode.value = 'finder-report';
            modalClaimTitle.textContent = 'Reportar Hallazgo y Filtro';
            claimItemName.textContent = `Objeto buscado: ${item.title}`;
            claimBadgeText.textContent = 'Referencia del reporte';
            claimQuestionText.textContent = item.desc ? item.desc : `${item.category} - ${item.location}`;
            labelClaimAnswer.textContent = 'Pregunta para confirmar al dueño*';
            inputClaimAnswer.placeholder = 'Ej. ¿Qué foto de fondo tiene o qué hay dentro?';
            labelClaimContact.textContent = 'Tu Teléfono / WhatsApp*';
            btnClaimSubmit.textContent = 'Enviar Pregunta al Dueño';
        } else {
            claimActionMode.value = 'claim';
            modalClaimTitle.textContent = 'Verificación de Propiedad';
            claimItemName.textContent = `Objeto: ${item.title}`;
            claimBadgeText.textContent = 'Pregunta del publicador';
            claimQuestionText.textContent = item.question;
            labelClaimAnswer.textContent = 'Tu Respuesta*';
            inputClaimAnswer.placeholder = 'Describe el detalle oculto...';
            labelClaimContact.textContent = 'Tu Teléfono / WhatsApp*';
            btnClaimSubmit.textContent = 'Enviar Respuesta al Publicador';
        }

        modalClaim.classList.remove('hidden');
    };

    // Abre el modal para que el dueño (Alumno A) responda la pregunta que dejó Alumno B
    window.responderPreguntaHallazgo = function(id) {
        const item = reports.find(r => r.id === id);
        if (!item) return;
        claimReportId.value = item.id;
        claimActionMode.value = 'owner-answer';

        modalClaimTitle.textContent = 'Confirmar que es tu Objeto';
        claimItemName.textContent = `Objeto: ${item.title}`;
        claimBadgeText.textContent = 'Pregunta de quien lo encontró';
        claimQuestionText.textContent = item.question;
        labelClaimAnswer.textContent = 'Tu Respuesta de Verificación*';
        inputClaimAnswer.value = '';
        inputClaimAnswer.placeholder = 'Escribe el detalle que demuestra que es tuyo...';
        labelClaimContact.textContent = 'Confirma tu WhatsApp*';
        inputClaimContact.value = item.ownerContact || '';
        btnClaimSubmit.textContent = 'Enviar Respuesta para Validación';

        modalClaim.classList.remove('hidden');
    };

    if (closeClaimModal) closeClaimModal.addEventListener('click', () => modalClaim.classList.add('hidden'));

    if (formClaimItem) {
        formClaimItem.addEventListener('submit', (e) => {
            e.preventDefault();
            const reportId = parseInt(claimReportId.value);
            const mode = claimActionMode.value;
            const answerVal = inputClaimAnswer.value.trim();
            const contactVal = inputClaimContact.value.trim();

            if (contieneLenguajeInapropiado(answerVal) || contieneLenguajeInapropiado(contactVal)) {
                alert("El texto ingresado contiene palabras no permitidas. Por favor, usa lenguaje adecuado.");
                return;
            }

            if (mode === 'finder-report') {
                reportsRef.child(reportId).update({
                    status: 'verifying',
                    question: answerVal,
                    claimAnswer: null,
                    claimContact: contactVal,
                    claimUserCode: currentUser.codigo
                });
                alert("¡Pregunta enviada al dueño!\nCuando el propietario responda, podrás revisar su respuesta en el mapa para confirmar la entrega.");
            } else if (mode === 'owner-answer') {
                reportsRef.child(reportId).update({
                    claimAnswer: answerVal,
                    ownerContact: contactVal
                });
                alert("¡Respuesta enviada!\nEl estudiante que encontró el objeto validará tu respuesta y te contactará por WhatsApp.");
            } else {
                reportsRef.child(reportId).update({
                    status: 'verifying',
                    claimAnswer: answerVal,
                    claimContact: contactVal,
                    claimUserCode: currentUser.codigo
                });
                alert("Tu respuesta ha sido enviada.\nEl estudiante que encontró el objeto la revisará y te contactará por WhatsApp si es correcta.");
            }

            modalClaim.classList.add('hidden');
            formClaimItem.reset();
        });
    }

    window.aprobarReclamo = function(id) {
        const pinGenerado = Math.floor(1000 + Math.random() * 9000).toString();
        const item = reports.find(r => r.id === id);

        reportsRef.child(id).update({
            status: 'approved',
            pin: pinGenerado
        });

        if (item && item.type === 'lost') {
            alert(`¡Dueño Confirmado!\n\nContacta al WhatsApp ${item.claimContact || item.ownerContact || ''} para devolver el objeto.\n\nEl dueño ya recibió su PIN de seguridad en la app; pídeselo al momento de la entrega para finalizar el reporte.`);
        } else {
            alert(`Reclamo Aprobado.\n\nEl sistema ha generado el PIN: [ ${pinGenerado} ]\n\nContacta al número ${item?.claimContact || ''} indicándole que aprobaste su respuesta y entrégale este PIN para solicitarlo al momento del encuentro físico.`);
        }
    };

    window.rechazarReclamo = function(id) {
        const item = reports.find(r => r.id === id);
        const updates = {
            status: 'active',
            claimAnswer: null,
            claimContact: null,
            claimUserCode: null
        };
        if (item && item.type === 'lost') {
            updates.question = null;
        }
        reportsRef.child(id).update(updates);

        alert("Solicitud rechazada. El reporte vuelve a estar activo en el plano.");
    };

    window.confirmarEntregaPin = function(id) {
        const item = reports.find(r => r.id === id);
        if (!item) return;

        const pinIngresado = prompt(`Ingresa el PIN de 4 dígitos proporcionado por el dueño al momento de la entrega:`);
        if (pinIngresado === null) return;

        if (pinIngresado.trim() === item.pin) {
            reportsRef.child(id).update({
                status: 'claimed'
            });
            alert("¡ENTREGA CONFIRMADA EXITOSAMENTE!\nEl reporte ha sido retirado.");
        } else {
            alert("PIN incorrecto.");
        }
    };

    window.eliminarReporte = function(id) {
        const item = reports.find(r => r.id === id);
        if (!item) return;

        if (!currentUser || currentUser.codigo !== item.userCode) {
            alert("Solo el estudiante que creó este reporte puede eliminarlo.");
            return;
        }

        if (confirm(`¿Seguro que deseas eliminar el reporte "${item.title}"?`)) {
            reportsRef.child(id).remove();
            alert("Reporte eliminado correctamente.");
        }
    };

    function abrirModalFormulario(tipo) {
        itemTypeVal.value = tipo;

        if (tipo === 'lost') {
            modalReportTitle.textContent = 'Reportar Objeto Perdido';
            labelItemLocation.textContent = 'Última zona donde se vio*';
            inputItemLocation.placeholder = 'Ej. Pabellón B - Piso 2';
            labelItemDesc.textContent = 'Características Generales (Públicas)';
            inputItemDesc.placeholder = 'Marca, color exterior (guárdate un detalle secreto)...';
            securityBoxTitleText.textContent = 'Contacto del Propietario';
            labelItemSecurity.textContent = 'Teléfono / WhatsApp de contacto*';
            inputItemSecurity.placeholder = 'Ej. 987654321';
            securityBoxHelp.textContent = 'Quien encuentre tu objeto te enviará una pregunta de verificación antes de coordinar.';
        } else {
            modalReportTitle.textContent = 'Reportar Objeto Encontrado';
            labelItemLocation.textContent = 'Referencia de Ubicación*';
            inputItemLocation.placeholder = 'Ej. Pabellón B - Piso 2';
            labelItemDesc.textContent = 'Detalles Generales (Públicos)';
            inputItemDesc.placeholder = 'Marca, color exterior...';
            securityBoxTitleText.textContent = 'Validación de Propiedad';
            labelItemSecurity.textContent = 'Pregunta para verificar al dueño*';
            inputItemSecurity.placeholder = 'Ej. ¿Qué foto de fondo de pantalla tiene?';
            securityBoxHelp.textContent = 'Tú revisarás la respuesta del solicitante antes de entregar el objeto.';
        }

        modalReport.classList.remove('hidden');
    }

    if (btnOpenReportFound) btnOpenReportFound.addEventListener('click', () => abrirModalFormulario('found'));
    if (btnOpenReportLost) btnOpenReportLost.addEventListener('click', () => abrirModalFormulario('lost'));
    if (closeReportModal) closeReportModal.addEventListener('click', () => modalReport.classList.add('hidden'));

    if (formReportItem) {
        formReportItem.addEventListener('submit', (e) => {
            e.preventDefault();
            const tipo = itemTypeVal.value;
            const titleVal = document.getElementById('item-title').value.trim();
            const locationVal = inputItemLocation.value.trim();
            const descVal = inputItemDesc.value.trim();
            const securityVal = inputItemSecurity.value.trim();

            if (
                contieneLenguajeInapropiado(titleVal) ||
                contieneLenguajeInapropiado(locationVal) ||
                contieneLenguajeInapropiado(descVal) ||
                contieneLenguajeInapropiado(securityVal)
            ) {
                alert("Tu reporte contiene palabras no permitidas. Por favor, redáctalo con lenguaje adecuado.");
                return;
            }

            pendingReportData = {
                title: titleVal,
                category: document.getElementById('item-category').value,
                location: locationVal,
                desc: descVal,
                question: tipo === 'found' ? securityVal : null,
                ownerContact: tipo === 'lost' ? securityVal : null,
                type: tipo
            };
            modalReport.classList.add('hidden');
            formReportItem.reset();
            activarModoPicker();
        });
    }

    function activarModoPicker() {
        isPickingLocation = true;
        mapPickerBanner.classList.remove('hidden');
        map.getContainer().style.cursor = 'crosshair';
    }

    function desactivarModoPicker() {
        isPickingLocation = false;
        pendingReportData = null;
        mapPickerBanner.classList.add('hidden');
        map.getContainer().style.cursor = '';
    }

    if (cancelPickerBtn) cancelPickerBtn.addEventListener('click', desactivarModoPicker);

    filterChips.forEach(chip => chip.addEventListener('click', (e) => {
        filterChips.forEach(c => c.classList.remove('active'));
        e.currentTarget.classList.add('active');
        currentFilter = e.currentTarget.getAttribute('data-filter');
        actualizarMapaYContadores();
    }));

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('ubi_session');
            currentUser = null;
            appContainer.classList.add('hidden');
            loginContainer.classList.remove('hidden');
        });
    }
});
