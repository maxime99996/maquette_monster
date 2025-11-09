// game.js - Version complète avec stockage persistant

const gameState = {
    currentUser: null,
    isLoggedIn: false,
    monstersPool: [
        { id: 'm1', name: 'Dracoflame', sprite: '🐉', type: 'feu', baseHP: 120, baseAttack: 45, baseDefense: 35 },
        { id: 'm2', name: 'Aquashark', sprite: '🦈', type: 'eau', baseHP: 100, baseAttack: 40, baseDefense: 40 },
        { id: 'm3', name: 'Terravolt', sprite: '🦏', type: 'terre', baseHP: 140, baseAttack: 35, baseDefense: 50 },
        { id: 'm4', name: 'Voltflash', sprite: '⚡', type: 'électrique', baseHP: 90, baseAttack: 50, baseDefense: 30 },
        { id: 'm5', name: "Rockzor", sprite: "🪨",type: 'roche', baseHP: 150, baseAttack: 18, baseDefense: 25 },
        { id: 'm6', name: "Spectrux", sprite: "👻",type: 'spectre', baseHP: 90, baseAttack: 22, baseDefense: 10 },
        { id: 'm7', name: "Flaky", sprite: "❄️",type: 'glace', baseHP: 100, baseAttack: 30, baseDefense: 15 },
        { id: 'm8', name: "Aerocrow", sprite: "🐦‍⬛",type: 'vole', baseHP: 80, baseAttack: 75, baseDefense: 18 },
        { id: 'm9', name: "musclefist", sprite: "💪",type: 'combat', baseHP: 100, baseAttack: 200, baseDefense: 13 },
        { id: 'm10', name: "Coqferno", sprite: "🐦‍🔥",type: 'feu', baseHP: 1000, baseAttack: 1000, baseDefense: 1000 },
        { id: 'm11', name: "Feuillaz", sprite: "🦎",type: 'plante', baseHP: 100, baseAttack: 45, baseDefense: 40 },
    ],
    currentEncounter: null,
    selectedMonsterId: null,
    currentCombat: null,
    combatInProgress: false
};

function saveUserData(username, userData) {
    try {
        localStorage.setItem(`user:${username}`, JSON.stringify(userData));
        console.log('Données sauvegardées:', username);
        return true;
    } catch (error) {
        console.error('Erreur de sauvegarde:', error);
        return false;
    }
}

function loadUserData(username) {
    try {
        const data = localStorage.getItem(`user:${username}`);
        if (data) {
            return JSON.parse(data);
        }
        return null;
    } catch (error) {
        console.log('Utilisateur non trouvé');
        return null;
    }
}

function checkUserExists(username) {
    try {
        const data = localStorage.getItem(`user:${username}`);
        return data !== null;
    } catch (error) {
        return false;
    }
}

function el(id) { return document.getElementById(id); }
function qAll(selector) { return Array.from(document.querySelectorAll(selector)); }
function hide(elem) { if(!elem) return; elem.classList.add('hidden'); }
function show(elem) { if(!elem) return; elem.classList.remove('hidden'); }
function setText(id, text) { const e = el(id); if(e) e.textContent = text; }

function cloneMonsterTemplate(template, level = 1) {
    return {
        id: `${template.id}-${Date.now()}-${Math.floor(Math.random()*1000)}`,
        name: template.name,
        sprite: template.sprite,
        type: template.type,
        level,
        hp: Math.max(1, Math.floor(template.baseHP * (0.9 + Math.random()*0.2)) + (level-1)*5),
        maxHp: Math.max(1, Math.floor(template.baseHP * (0.9 + Math.random()*0.2)) + (level-1)*5),
        attack: template.baseAttack + (level-1)*2,
        defense: template.baseDefense + (level-1)*2,
        isActive: false
    };
}

function createEnemy(difficulty) {
    const pool = [
        { name: "Spectrux", sprite: "👻", baseHP: 90, baseAttack: 22, baseDefense: 10 },
        { name: "Rockzor", sprite: "🪨", baseHP: 150, baseAttack: 18, baseDefense: 25 },
        { name: "Venomia", sprite: "🐍", baseHP: 100, baseAttack: 28, baseDefense: 12 },
        { name: "Flaky", sprite: "❄️", baseHP: 100, baseAttack: 30, baseDefense: 15 },
        { name: "Aerocrow", sprite: "🐦‍⬛", baseHP: 80, baseAttack: 75, baseDefense: 18 } ,
        { name: "musclefist", sprite: "💪", baseHP: 100, baseAttack: 200, baseDefense: 13 },
        { name: "Feuillaz", sprite: "🦎", baseHP: 100, baseAttack: 45, baseDefense: 40 }
        
    ];
    const template = pool[Math.floor(Math.random()*pool.length)];
    const levelMap = { easy: 2, medium: 6, hard: 10 };
    const lvl = levelMap[difficulty] || 3;
    return {
        id: `enemy-${Date.now()}-${Math.floor(Math.random()*1000)}`,
        name: template.name,
        sprite: template.sprite,
        level: lvl,
        hp: template.baseHP + lvl*2,
        maxHp: template.baseHP + lvl*2,
        attack: template.baseAttack + Math.floor(lvl/2),
        defense: template.baseDefense + Math.floor(lvl/3)
    };
}

document.addEventListener('DOMContentLoaded', () => {
    initializeEventListeners();
    showAuthSection();
    console.log('Jeu initialisé avec succès');
});

function initializeEventListeners() {
    qAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const page = btn.dataset.page;
            if (!gameState.isLoggedIn && page !== 'home') {
                alert('Veuillez vous connecter pour accéder à cette page.');
                return;
            }
            navigateTo(page);
        });
    });

    qAll('.auth-tab').forEach(tab => {
        tab.addEventListener('click', () => switchAuthTab(tab.dataset.tab));
    });

    el('register-submit')?.addEventListener('click', handleRegister);
    el('login-submit')?.addEventListener('click', handleLogin);
    el('logout-btn')?.addEventListener('click', handleLogout);

    el('rgpd-link')?.addEventListener('click', (e)=>{ e.preventDefault(); showRGPDModal(); });
    el('footer-rgpd-link')?.addEventListener('click', (e)=>{ e.preventDefault(); showRGPDModal(); });
    qAll('.close-modal, .modal-close-btn').forEach(btn => btn.addEventListener('click', hideRGPDModal));

    qAll('.explore-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const zone = e.target.closest('.zone-card')?.dataset.zone;
            exploreZone(zone);
        });
    });

    el('capture-btn')?.addEventListener('click', captureMonster);
    el('flee-btn')?.addEventListener('click', flee);

    qAll('.challenge-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const difficulty = e.target.closest('.opponent-card')?.dataset.difficulty;
            if (!gameState.selectedMonsterId) {
                alert('Veuillez d\'abord sélectionner un monstre pour le combat !');
                return;
            }
            startCombat(difficulty);
        });
    });

    el('attack-btn')?.addEventListener('click', ()=>combatAction('attack'));
    el('defend-btn')?.addEventListener('click', ()=>combatAction('defend'));
    el('surrender-btn')?.addEventListener('click', endCombat);
    el('new-combat-btn')?.addEventListener('click', setupNewCombat);

    qAll('.inv-tab').forEach(tab => tab.addEventListener('click', ()=>switchInventoryTab(tab.dataset.invTab)));
}

function navigateTo(page) {
    qAll('.page').forEach(p => p.classList.remove('active'));
    const target = el(`${page}-page`);
    if (target) target.classList.add('active');
    gameState.currentPage = page;

    if (page === 'team') displayTeam();
    if (page === 'inventory') displayInventory();
    if (page === 'combat') displayCombatTeamSelection();
}

function showAuthSection() {
    el('auth-section').style.display = 'block';
    el('dashboard-section').classList.add('hidden');
    switchAuthTab('login');
}

function showDashboard() {
    el('auth-section').style.display = 'none';
    el('dashboard-section').classList.remove('hidden');
    updateStats();
}

function switchAuthTab(tab) {
    qAll('.auth-tab').forEach(t => t.classList.remove('active'));
    qAll('.auth-form').forEach(f => f.classList.remove('active'));
    document.querySelector(`.auth-tab[data-tab="${tab}"]`)?.classList.add('active');
    el(`${tab}-form`)?.classList.add('active');
}

function handleRegister() {
    const username = el('register-username').value?.trim();
    const email = el('register-email').value?.trim();
    const password = el('register-password').value;
    const rgpdAccepted = el('rgpd-accept')?.checked;

    console.log('Tentative d\'inscription:', username, email);

    if (!username || !email || !password) {
        alert('Veuillez remplir tous les champs.');
        return;
    }
    if (!rgpdAccepted) {
        alert('Vous devez accepter la politique de confidentialité.');
        return;
    }

    const exists = checkUserExists(username);
    console.log('Utilisateur existe déjà?', exists);
    
    if (exists) {
        alert('Ce pseudo est déjà pris.');
        return;
    }

    const starterTeam = [
        cloneMonsterTemplate(gameState.monstersPool[0], 1),
        cloneMonsterTemplate(gameState.monstersPool[1], 1),
        cloneMonsterTemplate(gameState.monstersPool[2], 1)
    ];

    const newUser = {
        username,
        email,
        password,
        monsters: starterTeam,
        activeTeam: starterTeam.slice(0, 3).map(m => m.id),
        playerStats: { monstersCount: starterTeam.length, wins: 0, level: 1, gold: 100 }
    };

    console.log('Tentative de sauvegarde du nouvel utilisateur...');
    const saved = saveUserData(username, newUser);
    
    if (saved) {
        console.log('Inscription réussie!');
        alert('Inscription réussie ! Vous pouvez maintenant vous connecter.');
        switchAuthTab('login');
        el('login-username').value = username;
    } else {
        console.error('Échec de la sauvegarde');
        alert('Erreur lors de l\'inscription. Veuillez réessayer.');
    }
}

function handleLogin() {
    const username = el('login-username').value?.trim();
    const password = el('login-password').value;

    console.log('Tentative de connexion:', username);

    if (!username || !password) {
        alert('Veuillez remplir tous les champs.');
        return;
    }

    const user = loadUserData(username);
    console.log('Utilisateur chargé:', user ? 'trouvé' : 'non trouvé');
    
    if (!user || user.password !== password) {
        alert('Identifiants incorrects.');
        return;
    }

    gameState.currentUser = user;
    gameState.isLoggedIn = true;

    user.monsters = user.monsters || [];
    user.activeTeam = user.activeTeam || user.monsters.map(m => m.id).slice(0, 3);
    user.playerStats = user.playerStats || { monstersCount: user.monsters.length, wins: 0, level: 1, gold: 100 };

    el('user-name').textContent = user.username;
    console.log('Connexion réussie!');
    showDashboard();
    navigateTo('home');
}

function handleLogout() {
    if (!confirm('Voulez-vous vraiment vous déconnecter ?')) return;
    
    if (gameState.currentUser) {
        saveUserData(gameState.currentUser.username, gameState.currentUser);
    }
    
    gameState.isLoggedIn = false;
    gameState.currentUser = null;
    showAuthSection();
    navigateTo('home');
    el('user-name').textContent = 'Joueur';
}

function displayTeam() {
    const activeContainer = el('active-team');
    const reserveContainer = el('reserve-monsters');
    activeContainer.innerHTML = '';
    reserveContainer.innerHTML = '';

    if (!gameState.currentUser) {
        activeContainer.innerHTML = '<p>Aucun joueur connecté</p>';
        reserveContainer.innerHTML = '<p>Aucun joueur connecté</p>';
        return;
    }

    const monsters = gameState.currentUser.monsters || [];
    const activeIds = new Set(gameState.currentUser.activeTeam || []);

    monsters.forEach(mon => {
        const card = document.createElement('div');
        card.className = 'monster-card';
        card.innerHTML = `
            <div class="monster-sprite">${mon.sprite}</div>
            <h3>${mon.name}</h3>
            <p>Niveau ${mon.level}</p>
            <p>PV: ${Math.max(0, Math.floor(mon.hp))}/${mon.maxHp}</p>
            <p>Attaque: ${mon.attack}</p>
            <p>Défense: ${mon.defense}</p>
            <div class="monster-actions"></div>
        `;
        const actions = card.querySelector('.monster-actions');

        if (activeIds.has(mon.id)) {
            const btn = document.createElement('button');
            btn.textContent = 'Retirer';
            btn.className = 'btn-deactivate';
            btn.addEventListener('click', () => toggleMonsterActive(mon.id));
            actions.appendChild(btn);
            activeContainer.appendChild(card);
        } else {
            const btn = document.createElement('button');
            btn.textContent = 'Activer';
            btn.className = 'btn-activate';
            btn.addEventListener('click', () => toggleMonsterActive(mon.id));
            actions.appendChild(btn);
            reserveContainer.appendChild(card);
        }
    });

    if (!activeContainer.children.length) {
        activeContainer.innerHTML = '<p style="grid-column:1/-1; text-align:center; color:#b0b0b0;">Aucun monstre dans l\'équipe active</p>';
    }
    if (!reserveContainer.children.length) {
        reserveContainer.innerHTML = '<p style="grid-column:1/-1; text-align:center; color:#b0b0b0;">Aucun monstre en réserve</p>';
    }
}

function toggleMonsterActive(monsterId) {
    const user = gameState.currentUser;
    if (!user) return;
    user.activeTeam = user.activeTeam || [];

    const idx = user.activeTeam.indexOf(monsterId);
    if (idx > -1) {
        user.activeTeam.splice(idx, 1);
    } else {
        if (user.activeTeam.length < 6) {
            user.activeTeam.push(monsterId);
        } else {
            alert('6 monstres maximum dans l\'équipe active.');
            return;
        }
    }
    
    saveUserData(user.username, user);
    displayTeam();
}

function exploreZone(zone) {
    if (!gameState.isLoggedIn) {
        alert('Connectez-vous pour explorer.');
        return;
    }
    
    const template = gameState.monstersPool[Math.floor(Math.random() * gameState.monstersPool.length)];
    const lvl = Math.max(1, Math.floor(Math.random()*5) + (zone === 'forest' ? 1 : zone === 'mountain' ? 4 : zone === 'volcano' ? 9 : 14));
    const wild = cloneMonsterTemplate(template, lvl);

    gameState.currentEncounter = wild;
    
    setText('wild-monster-name', wild.name);
    setText('wild-hp', wild.hp);
    setText('wild-attack', wild.attack);
    setText('wild-defense', wild.defense);
    document.querySelector('#wild-monster .monster-sprite').textContent = wild.sprite;

    el('encounter-section').classList.remove('hidden');
}

function captureMonster() {
    const monster = gameState.currentEncounter;
    if (!monster) return;
    
    const chance = Math.random();
    const hpFactor = (monster.hp / monster.maxHp);
    const captureThreshold = 0.6 + (1 - hpFactor) * 0.5;
    
    if (chance < captureThreshold) {
        gameState.currentUser.monsters.push(monster);
        gameState.currentUser.playerStats.monstersCount = gameState.currentUser.monsters.length;
        
        saveUserData(gameState.currentUser.username, gameState.currentUser);
        
        alert(`${monster.name} a été capturé !`);
        el('encounter-section').classList.add('hidden');
    } else {
        alert(`${monster.name} s'est échappé !`);
        el('encounter-section').classList.add('hidden');
    }
    
    gameState.currentEncounter = null;
    updateStats();
}

function flee() {
    el('encounter-section').classList.add('hidden');
    gameState.currentEncounter = null;
    alert('Vous avez fui le combat.');
}

function displayCombatTeamSelection() {
    const container = el('combat-team-selection');
    container.innerHTML = '';

    if (!gameState.currentUser) {
        container.innerHTML = '<p>Connectez-vous pour voir votre équipe.</p>';
        return;
    }

    const user = gameState.currentUser;
    const allMonsters = user.monsters || [];
    const activeIds = new Set(user.activeTeam || []);

    // 👉 On ne garde que les monstres actifs
    const activeMonsters = allMonsters.filter(m => activeIds.has(m.id));

    if (activeMonsters.length === 0) {
        container.innerHTML = '<p>Aucun monstre actif. Activez-en dans la page Équipe !</p>';
        return;
    }

    // 🔥 On affiche uniquement les monstres actifs
    activeMonsters.forEach(mon => {
        const hpPercent = (mon.hp / mon.maxHp) * 100;
        const card = document.createElement('div');
        card.className = 'combat-monster-card';
        card.dataset.monsterId = mon.id;
        
        card.innerHTML = `
            <div class="monster-sprite">${mon.sprite}</div>
            <h4>${mon.name}</h4>
            <p>Niveau ${mon.level}</p>
            <div class="monster-hp-bar">
                <div class="monster-hp-fill ${hpPercent > 50 ? 'hp-high' : hpPercent > 25 ? 'hp-medium' : 'hp-low'}"
                     style="width:${hpPercent}%"></div>
            </div>
            <p class="hp-text">${mon.hp > 0 ? `PV: ${Math.floor(mon.hp)}/${mon.maxHp}` : '<span class="ko-text">K.O.</span>'}</p>
        `;
        
        if (mon.hp > 0) {
            card.addEventListener('click', () => selectMonsterForCombat(mon.id));
        } else {
            card.classList.add('disabled');
        }
        
        container.appendChild(card);
    });

    // Sélection automatique du premier monstre actif vivant
    const firstValid = activeMonsters.find(m => m.hp > 0);
    if (firstValid) {
        gameState.selectedMonsterId = firstValid.id;
        updateMonsterSelection();
    } else {
        gameState.selectedMonsterId = null;
        alert('Tous vos monstres actifs sont K.O. ! Vous ne pouvez pas combattre.');
    }
}


function selectMonsterForCombat(monsterId) {
    gameState.selectedMonsterId = monsterId;
    updateMonsterSelection();
}

function updateMonsterSelection() {
    qAll('.combat-monster-card').forEach(card => {
        card.classList.remove('selected');
        if (card.dataset.monsterId === gameState.selectedMonsterId) {
            card.classList.add('selected');
        }
    });
}

function startCombat(difficulty) {
    if (!gameState.currentUser) {
        alert('Connectez-vous.');
        return;
    }
    if (!gameState.selectedMonsterId) {
        alert('Veuillez sélectionner un monstre pour le combat !');
        return;
    }

    const playerMonster = gameState.currentUser.monsters.find(m => m.id === gameState.selectedMonsterId);
    if (!playerMonster) {
        alert('Monstre sélectionné introuvable.');
        return;
    }
    if (playerMonster.hp <= 0) {
        alert('Ce monstre est K.O. ! Choisissez un autre monstre.');
        return;
    }

    const player = JSON.parse(JSON.stringify(playerMonster));
    const enemy = createEnemy(difficulty || 'easy');

    gameState.currentCombat = {
        player,
        enemy,
        turn: 'player',
        log: []
    };
    gameState.combatInProgress = true;

    el('combat-setup').classList.add('hidden');
    el('combat-arena').classList.remove('hidden');
    el('combat-result').classList.add('hidden');
    el('combat-actions').style.display = 'flex';

    document.querySelector('#combat-log').innerHTML = '<p>Le combat commence !</p>';
    updateCombatDisplay();
    addCombatLog('Le combat commence !');
}

function updateCombatDisplay() {
    const combat = gameState.currentCombat;
    if (!combat) return;
    const player = combat.player, enemy = combat.enemy;

    setText('player-monster-name', player.name);
    setText('enemy-monster-name', enemy.name);

    setText('player-hp-text', `PV: ${Math.max(0, Math.floor(player.hp))}/${player.maxHp}`);
    setText('enemy-hp-text', `PV: ${Math.max(0, Math.floor(enemy.hp))}/${enemy.maxHp}`);

    el('player-hp-fill').style.width = `${Math.max(0, (player.hp / player.maxHp) * 100)}%`;
    el('enemy-hp-fill').style.width = `${Math.max(0, (enemy.hp / enemy.maxHp) * 100)}%`;

    document.querySelector('#player-monster .monster-sprite').textContent = player.sprite;
    document.querySelector('#enemy-monster .monster-sprite').textContent = enemy.sprite;
}

function addCombatLog(msg) {
    const log = el('combat-log');
    if (!log) return;
    const p = document.createElement('p');
    p.textContent = msg;
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
}

function combatAction(action) {
    const combat = gameState.currentCombat;
    if (!combat || !gameState.combatInProgress) return;

    const player = combat.player;
    const enemy = combat.enemy;

    el('combat-actions').querySelectorAll('button').forEach(b => b.disabled = true);

    if (action === 'attack') {
        const base = Math.max(1, Math.floor(player.attack - enemy.defense / 2));
        const damage = base + Math.floor(Math.random() * 6);
        enemy.hp = Math.max(0, enemy.hp - damage);
        addCombatLog(`${player.name} attaque et inflige ${damage} dégâts !`);
        updateCombatDisplay();

        if (enemy.hp <= 0) {
            setTimeout(() => winCombat(), 300);
            return;
        }
    } else if (action === 'defend') {
        player.tempDefense = (player.defense || 0) * 1.6;
        addCombatLog(`${player.name} se met en garde !`);
    }

    setTimeout(() => {
        const effDef = player.tempDefense || player.defense || 0;
        const baseE = Math.max(1, Math.floor(enemy.attack - effDef / 2));
        const damageE = baseE + Math.floor(Math.random() * 6);
        player.hp = Math.max(0, player.hp - damageE);
        addCombatLog(`${enemy.name} attaque et inflige ${damageE} dégâts !`);
        player.tempDefense = null;
        updateCombatDisplay();

        if (player.hp <= 0) {
            setTimeout(() => loseCombat(), 300);
            return;
        }

        el('combat-actions').querySelectorAll('button').forEach(b => b.disabled = false);
    }, 800);
}

function winCombat() {
    gameState.combatInProgress = false;
    addCombatLog('Victoire : l\'ennemi est vaincu !');

    const user = gameState.currentUser;
    if (user) {
        user.playerStats.wins++;
        user.playerStats.gold += 50;
        user.playerStats.level = Math.floor(user.playerStats.wins / 3) + 1;

        const orig = user.monsters.find(m => m.id === gameState.selectedMonsterId);
        if (orig) {
            orig.level += 1;
            orig.maxHp += 5;
            orig.attack += 2;
            orig.defense += 1;
            orig.hp = orig.maxHp;
        }
        
        saveUserData(user.username, user);
    }

    el('combat-actions').style.display = 'none';
    el('combat-result').classList.remove('hidden');
    setText('result-title', 'Victoire !');
    setText('result-message', 'Vous avez gagné 50 pièces d\'or et de l\'expérience !');
    updateStats();
}

function loseCombat() {
    gameState.combatInProgress = false;
    addCombatLog('Défaite : votre monstre est K.O.');

    const user = gameState.currentUser;
    if (user) {
        const orig = user.monsters.find(m => m.id === gameState.selectedMonsterId);
        if (orig) {
            orig.hp = 0;
        }
        
        saveUserData(user.username, user);
    }

    el('combat-actions').style.display = 'none';
    el('combat-result').classList.remove('hidden');
    setText('result-title', 'Défaite...');
    setText('result-message', 'Votre monstre est K.O. Réessayez !');
    updateStats();
}

function endCombat() {
    gameState.combatInProgress = false;
    addCombatLog('Vous avez abandonné le combat.');
    
    const user = gameState.currentUser;
    if (user) {
        const orig = user.monsters.find(m => m.id === gameState.selectedMonsterId);
        if (orig) {
            orig.hp = Math.max(1, Math.floor(orig.hp / 2));
        }
        
        saveUserData(user.username, user);
    }
    
    el('combat-actions').style.display = 'none';
    el('combat-result').classList.remove('hidden');
    setText('result-title', 'Abandon');
    setText('result-message', 'Vous avez abandonné. Votre monstre est blessé.');
    updateStats();
}

function setupNewCombat() {
    // Réinitialiser l'état du combat
    gameState.currentCombat = null;
    gameState.combatInProgress = false;
    gameState.selectedMonsterId = null;
    
    el('combat-result').classList.add('hidden');
    el('combat-actions').style.display = 'flex';
    el('combat-arena').classList.add('hidden');
    el('combat-setup').classList.remove('hidden');
    document.getElementById('combat-log').innerHTML = '';
    
    // Réactiver les boutons d'action
    el('combat-actions').querySelectorAll('button').forEach(b => b.disabled = false);
    
    displayCombatTeamSelection();
}

function displayInventory() {
    const defaultInventory = {
        potions: [
            { id: 1, name: 'Potion de soin', icon: '🧪', quantity: 3 },
            { id: 2, name: 'Super Potion', icon: '💉', quantity: 1 }
        ],
        equipment: [],
        items: []
    };

    const inv = (gameState.currentUser && gameState.currentUser.inventory) ? gameState.currentUser.inventory : defaultInventory;

    function renderCategory(categoryId, list) {
        const container = el(categoryId);
        if (!container) return;
        container.innerHTML = '';
        list.forEach(it => {
            const card = document.createElement('div');
            card.className = 'item-card';
            card.innerHTML = `
                <div class="item-icon">${it.icon || '📦'}</div>
                <h4>${it.name}</h4>
                <p class="item-quantity">Quantité: ${it.quantity || 0}</p>
                <button class="use-item-btn" ${(it.quantity || 0) === 0 ? 'disabled' : ''}>Utiliser</button>
            `;
            card.querySelector('.use-item-btn')?.addEventListener('click', () => {
                alert(`Utilisé : ${it.name} (effet non-implémenté pour l'instant).`);
                it.quantity = Math.max(0, (it.quantity || 0) - 1);
                renderCategory(categoryId, list);
            });
            container.appendChild(card);
        });
    }

    renderCategory('potions-inv', inv.potions || []);
    renderCategory('equipment-inv', inv.equipment || []);
    renderCategory('items-inv', inv.items || []);
}

function switchInventoryTab(tab) {
    qAll('.inv-tab').forEach(t => t.classList.remove('active'));
    qAll('.inventory-grid').forEach(g => g.classList.remove('active'));
    document.querySelector(`.inv-tab[data-inv-tab="${tab}"]`)?.classList.add('active');
    el(`${tab}-inv`)?.classList.add('active');
}

function updateStats() {
    if (!gameState.currentUser) {
        setText('monsters-count', '0');
        setText('wins-count', '0');
        setText('player-level', '1');
        setText('gold-count', '100');
        return;
    }
    const stats = gameState.currentUser.playerStats || { monstersCount: 0, wins: 0, level: 1, gold: 100 };
    setText('monsters-count', stats.monstersCount ?? gameState.currentUser.monsters.length);
    setText('wins-count', stats.wins ?? 0);
    setText('player-level', stats.level ?? 1);
    setText('gold-count', stats.gold ?? 100);
}

function showRGPDModal() { el('rgpd-modal')?.classList.remove('hidden'); }
function hideRGPDModal() { el('rgpd-modal')?.classList.add('hidden'); }

window.__GAME_STATE = gameState;
