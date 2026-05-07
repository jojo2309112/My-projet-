// API URLs
const API_URL = 'http://localhost:3000';

// Afficher l'onglet sélectionné
function showTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    document.getElementById(`tab-${tabName}`).classList.add('active');
    event.target.classList.add('active');
    
    // Charger les données
    if(tabName === 'vols') loadVols();
    else if(tabName === 'avions') loadAvions();
    else if(tabName === 'passagers') loadPassagers();
    else if(tabName === 'reservations') loadReservations();
}

// ============ VOLS ============
async function loadVols() {
    const response = await fetch(`${API_URL}/vols`);
    const vols = await response.json();
    
    const container = document.getElementById('volsList');
    container.innerHTML = vols.map(vol => `
        <div class="card">
            <h4>✈️ ${vol.numero_vol}</h4>
            <p>🛫 ${vol.ville_depart} → 🛬 ${vol.ville_arrivee}</p>
            <p>📅 Départ: ${new Date(vol.date_depart).toLocaleString()}</p>
            <p>📍 Arrivée: ${new Date(vol.date_arrivee).toLocaleString()}</p>
            <div class="card-actions">
                <button class="btn-edit" onclick="editVol(${vol.id})">✏️ Modifier</button>
                <button class="btn-delete" onclick="deleteVol(${vol.id})">🗑️ Supprimer</button>
            </div>
        </div>
    `).join('');
    
    // Charger avions pour le select
    const avionsResponse = await fetch(`${API_URL}/avions`);
    const avions = await avionsResponse.json();
    const selectAvion = document.getElementById('volAvionId');
    selectAvion.innerHTML = '<option value="">Sélectionner un avion</option>' + 
        avions.map(a => `<option value="${a.id}">${a.immatriculation} - ${a.modele}</option>`).join('');
}

async function saveVol() {
    const id = document.getElementById('volId').value;
    const vol = {
        numero_vol: document.getElementById('volNumero').value,
        ville_depart: document.getElementById('volDepart').value,
        ville_arrivee: document.getElementById('volArrivee').value,
        date_depart: document.getElementById('volDateDepart').value,
        date_arrivee: document.getElementById('volDateArrivee').value,
        avion_id: document.getElementById('volAvionId').value
    };
    
    if(id) {
        await fetch(`${API_URL}/vols/${id}`, {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(vol)
        });
    } else {
        await fetch(`${API_URL}/vols`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(vol)
        });
    }
    
    clearVolForm();
    loadVols();
}

function editVol(id) {
    // Récupérer et remplir le formulaire
    fetch(`${API_URL}/vols/${id}`).then(r => r.json()).then(vol => {
        document.getElementById('volId').value = vol.id;
        document.getElementById('volNumero').value = vol.numero_vol;
        document.getElementById('volDepart').value = vol.ville_depart;
        document.getElementById('volArrivee').value = vol.ville_arrivee;
        document.getElementById('volDateDepart').value = vol.date_depart.slice(0,16);
        document.getElementById('volDateArrivee').value = vol.date_arrivee.slice(0,16);
        document.getElementById('volAvionId').value = vol.avion_id;
    });
}

async function deleteVol(id) {
    if(confirm('Supprimer ce vol ?')) {
        await fetch(`${API_URL}/vols/${id}`, {method: 'DELETE'});
        loadVols();
    }
}

function clearVolForm() {
    document.getElementById('volId').value = '';
    document.getElementById('volNumero').value = '';
    document.getElementById('volDepart').value = '';
    document.getElementById('volArrivee').value = '';
    document.getElementById('volDateDepart').value = '';
    document.getElementById('volDateArrivee').value = '';
    document.getElementById('volAvionId').value = '';
}

// ============ AVIONS ============
async function loadAvions() {
    const response = await fetch(`${API_URL}/avions`);
    const avions = await response.json();
    
    const container = document.getElementById('avionsList');
    container.innerHTML = avions.map(avion => `
        <div class="card">
            <h4>🛩️ ${avion.modele}</h4>
            <p>Immatriculation: ${avion.immatriculation}</p>
            <p>Capacité: ${avion.capacite} places</p>
            <p>Compagnie: ${avion.compagnie}</p>
            <div class="card-actions">
                <button class="btn-edit" onclick="editAvion(${avion.id})">✏️ Modifier</button>
                <button class="btn-delete" onclick="deleteAvion(${avion.id})">🗑️ Supprimer</button>
            </div>
        </div>
    `).join('');
}

async function saveAvion() {
    const id = document.getElementById('avionId').value;
    const avion = {
        immatriculation: document.getElementById('avionImmat').value,
        modele: document.getElementById('avionModele').value,
        capacite: document.getElementById('avionCapacite').value,
        compagnie: document.getElementById('avionCompagnie').value
    };
    
    if(id) {
        await fetch(`${API_URL}/avions/${id}`, {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(avion)
        });
    } else {
        await fetch(`${API_URL}/avions`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(avion)
        });
    }
    
    document.getElementById('avionId').value = '';
    document.getElementById('avionImmat').value = '';
    document.getElementById('avionModele').value = '';
    document.getElementById('avionCapacite').value = '';
    document.getElementById('avionCompagnie').value = '';
    loadAvions();
}

function editAvion(id) {
    fetch(`${API_URL}/avions/${id}`).then(r => r.json()).then(avion => {
        document.getElementById('avionId').value = avion.id;
        document.getElementById('avionImmat').value = avion.immatriculation;
        document.getElementById('avionModele').value = avion.modele;
        document.getElementById('avionCapacite').value = avion.capacite;
        document.getElementById('avionCompagnie').value = avion.compagnie;
    });
}

async function deleteAvion(id) {
    if(confirm('Supprimer cet avion ?')) {
        await fetch(`${API_URL}/avions/${id}`, {method: 'DELETE'});
        loadAvions();
    }
}

// ============ PASSAGERS ============
async function loadPassagers() {
    const response = await fetch(`${API_URL}/passagers`);
    const passagers = await response.json();
    
    const container = document.getElementById('passagersList');
    container.innerHTML = passagers.map(p => `
        <div class="card">
            <h4>👤 ${p.nom}</h4>
            <p>📧 ${p.email}</p>
            <p>📞 ${p.telephone}</p>
            <p>🛂 Passeport: ${p.numero_passeport}</p>
            <div class="card-actions">
                <button class="btn-edit" onclick="editPassager(${p.id})">✏️ Modifier</button>
                <button class="btn-delete" onclick="deletePassager(${p.id})">🗑️ Supprimer</button>
            </div>
        </div>
    `).join('');
}

async function savePassager() {
    const id = document.getElementById('passagerId').value;
    const passager = {
        nom: document.getElementById('passagerNom').value,
        email: document.getElementById('passagerEmail').value,
        telephone: document.getElementById('passagerTelephone').value,
        numero_passeport: document.getElementById('passagerPassport').value
    };
    
    if(id) {
        await fetch(`${API_URL}/passagers/${id}`, {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(passager)
        });
    } else {
        await fetch(`${API_URL}/passagers`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(passager)
        });
    }
    
    clearPassagerForm();
    loadPassagers();
}

function editPassager(id) {
    fetch(`${API_URL}/passagers/${id}`).then(r => r.json()).then(p => {
        document.getElementById('passagerId').value = p.id;
        document.getElementById('passagerNom').value = p.nom;
        document.getElementById('passagerEmail').value = p.email;
        document.getElementById('passagerTelephone').value = p.telephone;
        document.getElementById('passagerPassport').value = p.numero_passeport;
    });
}

async function deletePassager(id) {
    if(confirm('Supprimer ce passager ?')) {
        await fetch(`${API_URL}/passagers/${id}`, {method: 'DELETE'});
        loadPassagers();
    }
}

function clearPassagerForm() {
    document.getElementById('passagerId').value = '';
    document.getElementById('passagerNom').value = '';
    document.getElementById('passagerEmail').value = '';
    document.getElementById('passagerTelephone').value = '';
    document.getElementById('passagerPassport').value = '';
}

// ============ RESERVATIONS ============
async function loadReservations() {
    const response = await fetch(`${API_URL}/reservations`);
    const reservations = await response.json();
    
    const container = document.getElementById('reservationsList');
    container.innerHTML = reservations.map(r => `
        <div class="card">
            <h4>🎫 Réservation #${r.id}</h4>
            <p>✈️ Vol: ${r.numero_vol}</p>
            <p>👤 Passager: ${r.nom_passager}</p>
            <p>💺 Classe: ${r.classe} - Siège: ${r.numero_siege}</p>
            <div class="card-actions">
                <button class="btn-edit" onclick="editReservation(${r.id})">✏️ Modifier</button>
                <button class="btn-delete" onclick="deleteReservation(${r.id})">🗑️ Supprimer</button>
            </div>
        </div>
    `).join('');
    
    // Remplir les selects
    const vols = await fetch(`${API_URL}/vols`).then(r => r.json());
    const passagers = await fetch(`${API_URL}/passagers`).then(r => r.json());
    
    document.getElementById('reservationVolId').innerHTML = '<option value="">Sélectionner un vol</option>' +
        vols.map(v => `<option value="${v.id}">${v.numero_vol} - ${v.ville_depart}→${v.ville_arrivee}</option>`).join('');
    
    document.getElementById('reservationPassagerId').innerHTML = '<option value="">Sélectionner un passager</option>' +
        passagers.map(p => `<option value="${p.id}">${p.nom} (${p.email})</option>`).join('');
}

async function saveReservation() {
    const id = document.getElementById('reservationId').value;
    const reservation = {
        vol_id: document.getElementById('reservationVolId').value,
        passager_id: document.getElementById('reservationPassagerId').value,
        classe: document.getElementById('reservationClasse').value,
        numero_siege: document.getElementById('reservationSiege').value
    };
    
    if(id) {
        await fetch(`${API_URL}/reservations/${id}`, {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(reservation)
        });
    } else {
        await fetch(`${API_URL}/reservations`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(reservation)
        });
    }
    
    clearReservationForm();
    loadReservations();
}

function editReservation(id) {
    fetch(`${API_URL}/reservations/${id}`).then(r => r.json()).then(r => {
        document.getElementById('reservationId').value = r.id;
        document.getElementById('reservationVolId').value = r.vol_id;
        document.getElementById('reservationPassagerId').value = r.passager_id;
        document.getElementById('reservationClasse').value = r.classe;
        document.getElementById('reservationSiege').value = r.numero_siege;
    });
}

async function deleteReservation(id) {
    if(confirm('Supprimer cette réservation ?')) {
        await fetch(`${API_URL}/reservations/${id}`, {method: 'DELETE'});
        loadReservations();
    }
}

function clearReservationForm() {
    document.getElementById('reservationId').value = '';
    document.getElementById('reservationVolId').value = '';
    document.getElementById('reservationPassagerId').value = '';
    document.getElementById('reservationClasse').value = '';
    document.getElementById('reservationSiege').value = '';
}

// Chargement initial
loadVols();
loadAvions();
loadPassagers();
loadReservations();