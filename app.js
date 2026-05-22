/**
 * Gravity Tech - Web Service & SaaS Simulator
 * 
 * =========================================================================
 * GUIA DE PRODUÃ‡ÃƒO: COMO INTEGRAR COM O FIREBASE REAL
 * =========================================================================
 * 
 * Para ativar o Firebase real em vez do simulador, inclua a CDN do Firebase no index.html:
 *   <script src="https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js"></script>
 *   <script src="https://www.gstatic.com/firebasejs/10.8.0/firebase-auth-compat.js"></script>
 * 
 * Descomente e configure a inicializaÃ§Ã£o abaixo no seu ambiente de produÃ§Ã£o:
 * 
 * const firebaseConfig = {
 *     apiKey: "SUA_API_KEY",
 *     authDomain: "SEU_AUTH_DOMAIN",
 *     projectId: "SEU_PROJECT_ID",
 *     storageBucket: "SEU_STORAGE_BUCKET",
 *     messagingSenderId: "SEU_MESSAGING_SENDER_ID",
 *     appId: "SEU_APP_ID"
 * };
 * 
 * firebase.initializeApp(firebaseConfig);
 * 
 * // AutenticaÃ§Ã£o com E-mail/Senha Real:
 * // firebase.auth().signInWithEmailAndPassword(email, password)
 * // firebase.auth().createUserWithEmailAndPassword(email, password)
 * // firebase.auth().sendPasswordResetEmail(email)
 * 
 * // AutenticaÃ§Ã£o com Google Real:
 * // const provider = new firebase.auth.GoogleAuthProvider();
 * // firebase.auth().signInWithPopup(provider);
 */


// =========================================================================
// 1. SIMULADOR DE FIREBASE AUTH E ESTADO DO USUÃRIO
// =========================================================================

const FirebaseAuthSimulator = {
    getUsers: function() {
        return JSON.parse(localStorage.getItem('gravity_users')) || [];
    },
    
    saveUsers: function(users) {
        localStorage.setItem('gravity_users', JSON.stringify(users));
    },

    getCurrentUser: function() {
        return JSON.parse(localStorage.getItem('gravity_current_user')) || null;
    },

    setCurrentUser: function(user) {
        localStorage.setItem('gravity_current_user', JSON.stringify(user));
    },

    register: function(salonName, email, password, plan) {
        let users = this.getUsers();
        if (users.find(u => u.email === email)) {
            throw new Error("Este e-mail jÃ¡ estÃ¡ cadastrado.");
        }
        
        let newUser = {
            id: 'uid_' + Math.random().toString(36).substr(2, 9),
            salonName: salonName,
            email: email,
            password: password,
            plan: plan, // essencial, elegance-trial, elegance, diamond
            joinedAt: new Date().toISOString()
        };

        users.push(newUser);
        this.saveUsers(users);
        this.setCurrentUser(newUser);
        return newUser;
    },

    login: function(email, password) {
        let users = this.getUsers();
        let user = users.find(u => u.email === email && u.password === password);
        
        if (!user) {
            // Conta mock default para testes rÃ¡pidos
            if (email === 'admin@salao.com' && password === '123456') {
                user = {
                    id: 'uid_admin',
                    salonName: 'SalÃ£o Elegance & Beauty',
                    email: email,
                    plan: 'elegance-trial',
                    joinedAt: new Date().toISOString()
                };
                this.setCurrentUser(user);
                return user;
            }
            throw new Error("E-mail ou senha invÃ¡lidos.");
        }
        
        this.setCurrentUser(user);
        return user;
    },

    loginWithGoogle: function() {
        // SimulaÃ§Ã£o do Pop-up do Google do Firebase
        let user = {
            id: 'uid_google_' + Math.random().toString(36).substr(2, 9),
            salonName: 'SalÃ£o Google Premium',
            email: 'parceiro.google@gmail.com',
            plan: 'elegance-trial', // Default para testar o feedback de 15 dias
            joinedAt: new Date().toISOString()
        };
        
        this.setCurrentUser(user);
        return user;
    },

    logout: function() {
        localStorage.removeItem('gravity_current_user');
    }
};

function getScopedKey(baseKey) {
    const user = FirebaseAuthSimulator.getCurrentUser();
    const email = (user && user.email) ? user.email : 'admin@salao.com';
    const safeEmail = email.replace(/[^a-zA-Z0-9]/g, '_');
    return `${baseKey}_${safeEmail}`;
}

function getCatalogAccentColor() {
    const key = getScopedKey('gravity_catalog_accent');
    return localStorage.getItem(key) || '#C5A880';
}

function getCatalogLayout() {
    const key = getScopedKey('gravity_catalog_layout');
    return localStorage.getItem(key) || 'grid';
}

function getCatalogButtonShape() {
    const key = getScopedKey('gravity_catalog_shape');
    return localStorage.getItem(key) || 'rounded';
}

function getLoyaltyStamps() {
    const key = getScopedKey('gravity_loyalty_stamps');
    let stamps = localStorage.getItem(key);
    if (stamps === null) {
        const user = FirebaseAuthSimulator.getCurrentUser();
        const isDemo = !user || user.email === 'admin@salao.com' || user.email === 'parceiro.google@gmail.com';
        stamps = isDemo ? 3 : 0;
        localStorage.setItem(key, stamps);
    }
    return parseInt(stamps, 10);
}

function saveLoyaltyStamps(stamps) {
    const key = getScopedKey('gravity_loyalty_stamps');
    localStorage.setItem(key, stamps);
}

function getBookings() {
    const key = getScopedKey('gravity_bookings');
    let list = JSON.parse(localStorage.getItem(key));
    if (!list) {
        const user = FirebaseAuthSimulator.getCurrentUser();
        const isDemo = !user || user.email === 'admin@salao.com' || user.email === 'parceiro.google@gmail.com';
        if (isDemo) {
            list = [
                { id: "book_1", client: "Gabriela Mendes", phone: "(11) 98888-7777", service: "Corte Feminino Premium", staff: "Ana Clara", date: "2026-05-21", time: "14:00" },
                { id: "book_2", client: "Mariana Costa", phone: "(21) 97777-6666", service: "ColoraÃ§Ã£o Maison Elegance", staff: "Juliana Reis", date: "2026-05-21", time: "16:30" }
            ];
            list.forEach(b => {
                if (!b.id) {
                    b.id = 'book_' + Math.random().toString(36).substr(2, 9);
                }
            });
        } else {
            list = [];
        }
        localStorage.setItem(key, JSON.stringify(list));
    }
    return list;
}

function saveBookings(list) {
    const key = getScopedKey('gravity_bookings');
    localStorage.setItem(key, JSON.stringify(list));
}

function renderLoyalty() {
    const stampGrid = document.getElementById('loyalty-stamp-grid');
    if (!stampGrid) return;
    const currentStamps = getLoyaltyStamps();
    stampGrid.innerHTML = Array.from({ length: 10 }, (_, i) => {
        const num = i + 1;
        const isActive = num <= currentStamps;
        return `<div class="stamp-slot ${isActive ? 'active' : ''}">${isActive ? 'âœ“' : num}</div>`;
    }).join('');
}

function renderViews() {
    const viewsEl = document.getElementById('stat-views');
    if (viewsEl) {
        const key = getScopedKey('gravity_views');
        let views = localStorage.getItem(key);
        if (views === null) {
            const user = FirebaseAuthSimulator.getCurrentUser();
            const isDemo = !user || user.email === 'admin@salao.com' || user.email === 'parceiro.google@gmail.com';
            views = isDemo ? '1150' : '0';
            localStorage.setItem(key, views);
        }
        viewsEl.innerText = parseInt(views, 10).toLocaleString('pt-BR');
    }
}



// =========================================================================
// 2. CONTROLE DE PÃGINAS E FLUXO DE NAVEGAÃ‡ÃƒO
// =========================================================================

let activePlanState = 'elegance-trial'; // Estado global do plano simulado no painel

function navigateTo(page, subPage = null, context = null) {
    // Hide all
    document.querySelectorAll('.page-section').forEach(el => el.classList.remove('page-active'));
    
    if (page === 'landing') {
        document.getElementById('landing-page').classList.add('page-active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } 
    else if (page === 'auth') {
        const user = FirebaseAuthSimulator.getCurrentUser();
        if (user) {
            showToast("VocÃª jÃ¡ estÃ¡ autenticado no painel.", "info");
            navigateTo('dashboard');
            return;
        }
        document.getElementById('auth-page').classList.add('page-active');
        if (subPage) {
            switchAuthSubpage(subPage);
        }
        if (context) {
            // PrÃ©-seleciona o plano no formulÃ¡rio de registro
            const selectEl = document.getElementById('reg-plan');
            if (selectEl) {
                selectEl.value = context;
            }
        }
    } 
    else if (page === 'dashboard') {
        const user = FirebaseAuthSimulator.getCurrentUser();
        if (!user) {
            showToast("Acesso Negado. Por favor, faÃ§a login.", "error");
            navigateTo('auth', 'login');
            return;
        }

        // Configura informaÃ§Ãµes no Dashboard
        document.getElementById('dash-user-name').innerText = user.salonName;
        document.getElementById('dash-salon-email').innerText = user.email;
        document.getElementById('dash-avatar').innerText = user.salonName.charAt(0).toUpperCase();
        
        // Define o plano padrÃ£o baseado na conta criada
        activePlanState = user.plan;
        
        // Limpa carrinho ao entrar no painel para isolamento de dados
        cart = [];
        
        // Reseta todos os formulÃ¡rios internos para evitar lixo ou persistÃªncia de sessÃµes anteriores
        const formsToReset = [
            'dashboard-booking-form',
            'dashboard-staff-form',
            'dashboard-services-form',
            'dashboard-catalog-form'
        ];
        formsToReset.forEach(id => {
            const form = document.getElementById(id);
            if (form) form.reset();
        });
        
        document.getElementById('dashboard-page').classList.add('page-active');
        applyPlanFeatures(activePlanState);
        switchDashboardTab('resumo');
        
        // Atualiza botÃµes da landing page
        initApp();
    }
}

function switchAuthSubpage(subpage) {
    document.querySelectorAll('.auth-subpage').forEach(el => el.classList.remove('active'));
    document.getElementById(`auth-${subpage}-subpage`).classList.add('active');
    
    // Altera rÃ³tulo do rodapÃ©
    const switchPrompt = document.getElementById('auth-switch-prompt');
    const switchBtn = document.getElementById('auth-switch-btn');
    
    if (subpage === 'login') {
        switchPrompt.innerText = "NÃ£o tem uma conta?";
        switchBtn.innerText = "Cadastre-se";
        switchBtn.setAttribute('onclick', "switchAuthSubpage('register')");
    } else if (subpage === 'register') {
        switchPrompt.innerText = "JÃ¡ possui conta?";
        switchBtn.innerText = "Fazer Login";
        switchBtn.setAttribute('onclick', "switchAuthSubpage('login')");
    } else {
        switchPrompt.innerText = "Voltar ao";
        switchBtn.innerText = "Login";
        switchBtn.setAttribute('onclick', "switchAuthSubpage('login')");
    }
}

function toggleAuthModes() {
    const isLoginActive = document.getElementById('auth-login-subpage').classList.contains('active');
    if (isLoginActive) {
        switchAuthSubpage('register');
    } else {
        switchAuthSubpage('login');
    }
}

// Inicializador de cabeÃ§alho baseado no estado do Firebase Auth
function initApp() {
    const user = FirebaseAuthSimulator.getCurrentUser();
    const lpAuthBtns = document.querySelector('.lp-auth-btns');
    
    if (user) {
        if (lpAuthBtns) {
            lpAuthBtns.innerHTML = `
                <button onclick="navigateTo('dashboard')" class="btn btn-primary" style="padding: 0.6rem 1.5rem; margin-right: 1rem;">Painel</button>
                <button onclick="handleLogout()" class="btn btn-secondary" style="padding: 0.6rem 1.5rem;">Sair</button>
            `;
        }
    } else {
        if (lpAuthBtns) {
            lpAuthBtns.innerHTML = `
                <button onclick="navigateTo('auth', 'login')" class="btn btn-secondary" style="padding: 0.6rem 1.5rem; margin-right: 1rem;">Entrar</button>
                <button onclick="navigateTo('auth', 'register')" class="btn btn-primary" style="padding: 0.6rem 1.5rem;">Criar Conta</button>
            `;
        }
    }
}

// Alternador visual para exibir/ocultar senha
function togglePasswordVisibility(inputId, btnEl) {
    const input = document.getElementById(inputId);
    if (!input) return;
    
    const openIcon = btnEl.querySelector('.eye-icon-open');
    const closedIcon = btnEl.querySelector('.eye-icon-closed');
    
    if (input.type === 'password') {
        input.type = 'text';
        if (openIcon) openIcon.style.display = 'none';
        if (closedIcon) closedIcon.style.display = 'block';
    } else {
        input.type = 'password';
        if (openIcon) openIcon.style.display = 'block';
        if (closedIcon) closedIcon.style.display = 'none';
    }
}


// =========================================================================
// 3. EVENTOS DE ENVIO DE FORMULÃRIO DE AUTH
// =========================================================================

function handleAuthSubmit(event, action) {
    event.preventDefault();
    
    const form = event.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    
    // ValidaÃ§Ã£o client-side extra para o registro
    if (action === 'register') {
        const pass = document.getElementById('reg-password').value;
        if (pass.length < 6) {
            showToast("A senha precisa ter no mÃ­nimo 6 caracteres.", "error");
            return;
        }
    }
    
    // Adiciona classe de carregamento e desativa clique duplo
    if (submitBtn) {
        submitBtn.classList.add('btn-loading');
        submitBtn.disabled = true;
    }
    
    // Simula tempo de resposta do Firebase Auth para maior fidelidade
    setTimeout(() => {
        try {
            if (action === 'register') {
                const salon = document.getElementById('reg-salon').value;
                const email = document.getElementById('reg-email').value;
                const pass = document.getElementById('reg-password').value;
                const plan = document.getElementById('reg-plan').value;

                FirebaseAuthSimulator.register(salon, email, pass, plan);
                showToast("Conta criada com sucesso pelo Firebase!", "success");
                navigateTo('dashboard');
            } 
            else if (action === 'login') {
                const email = document.getElementById('login-email').value;
                const pass = document.getElementById('login-password').value;

                FirebaseAuthSimulator.login(email, pass);
                showToast("Login efetuado com sucesso!", "success");
                navigateTo('dashboard');
            } 
            else if (action === 'recover') {
                const email = document.getElementById('recover-email').value;
                showToast(`E-mail de recuperaÃ§Ã£o enviado para ${email}!`, "success");
                switchAuthSubpage('login');
            }
        } catch(err) {
            showToast(err.message, "error");
        } finally {
            if (submitBtn) {
                submitBtn.classList.remove('btn-loading');
                submitBtn.disabled = false;
            }
        }
    }, 800);
}

function handleGoogleFirebaseLogin() {
    const googleBtn = document.querySelector('.btn-google');
    if (googleBtn) {
        googleBtn.classList.add('btn-loading');
        googleBtn.disabled = true;
    }
    
    showToast("Conectando com Firebase Auth...", "info");
    
    setTimeout(() => {
        try {
            const user = FirebaseAuthSimulator.loginWithGoogle();
            showToast(`Conectado com sucesso via Google (${user.email})!`, "success");
            navigateTo('dashboard');
        } catch (err) {
            showToast("Erro ao autenticar com o Google.", "error");
        } finally {
            if (googleBtn) {
                googleBtn.classList.remove('btn-loading');
                googleBtn.disabled = false;
            }
        }
    }, 1000);
}

function handleLogout() {
    FirebaseAuthSimulator.logout();
    cart = []; // Limpa o carrinho de compras
    showToast("VocÃª saiu do painel.", "info");
    initApp();
    navigateTo('landing');
}


// =========================================================================
// 4. SISTEMA DE PERMISSÃ•ES E TROCA DINÃ‚MICA DE PLANOS (SaaS Simulator)
// =========================================================================

function changeSimulatedPlan(plan) {
    let finalPlan = plan;
    let joinedAtDate = new Date().toISOString();
    
    if (plan === 'elegance-trial-expired') {
        finalPlan = 'elegance-trial';
        // Set joinedAt to 16 days ago to simulate expiration
        const pastDate = new Date();
        pastDate.setDate(pastDate.getDate() - 16);
        joinedAtDate = pastDate.toISOString();
    }
    
    activePlanState = finalPlan;
    
    // Atualiza o plano no perfil do usuÃ¡rio de forma simulada
    const user = FirebaseAuthSimulator.getCurrentUser();
    if (user) {
        user.plan = finalPlan;
        user.joinedAt = joinedAtDate;
        FirebaseAuthSimulator.setCurrentUser(user);
    }
    
    applyPlanFeatures(finalPlan);
    showToast(`Plano simulador alterado para: ${plan.toUpperCase()}`, "success");
}

function checkTrialStatus() {
    const user = FirebaseAuthSimulator.getCurrentUser();
    if (!user || user.plan !== 'elegance-trial') {
        const lock = document.getElementById('trial-expired-lock');
        if (lock) lock.style.display = 'none';
        return false;
    }

    const joinedDate = new Date(user.joinedAt);
    const currentDate = new Date();
    const diffTime = currentDate - joinedDate;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const daysRemaining = Math.max(0, 15 - diffDays);

    // Atualiza o contador de dias restantes na interface
    const trialDaysText = document.getElementById('trial-days-text');
    if (trialDaysText) {
        if (daysRemaining === 1) {
            trialDaysText.innerText = 'AVALIAÃ‡ÃƒO ELEGANCE: RESTA 1 DIA';
        } else if (daysRemaining === 0) {
            trialDaysText.innerText = 'AVALIAÃ‡ÃƒO ELEGANCE: EXPIRADO';
        } else {
            trialDaysText.innerText = `AVALIAÃ‡ÃƒO ELEGANCE: ${daysRemaining} DIAS RESTANTES`;
        }
    }

    if (diffDays >= 15) {
        showTrialExpiredLock();
        return true;
    } else {
        const lock = document.getElementById('trial-expired-lock');
        if (lock) lock.style.display = 'none';
        return false;
    }
}

function showTrialExpiredLock() {
    let lockEl = document.getElementById('trial-expired-lock');
    if (!lockEl) {
        lockEl = document.createElement('div');
        lockEl.id = 'trial-expired-lock';
        lockEl.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(26, 22, 19, 0.95);
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
            z-index: 9999;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 2rem;
            box-sizing: border-box;
            border-radius: 12px;
        `;
        
        lockEl.innerHTML = `
            <div style="
                max-width: 480px; 
                text-align: center; 
                background: #FAF7F2; 
                padding: 3rem 2rem; 
                border-radius: 16px; 
                box-shadow: 0 20px 40px rgba(0,0,0,0.3);
                border: 1px solid #C5A880;
                animation: modalFadeIn 0.4s ease;
            ">
                <div style="
                    width: 70px;
                    height: 70px;
                    background: #FAF3E7;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 0 auto 1.5rem auto;
                    border: 1px solid #C5A880;
                ">
                    <svg viewBox="0 0 24 24" style="width: 32px; height: 32px; fill: #8E7355;">
                        <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>
                    </svg>
                </div>
                
                <h3 style="
                    font-family: var(--font-serif, serif); 
                    font-size: 1.5rem; 
                    color: #2C2520; 
                    margin: 0 0 1rem 0;
                    letter-spacing: 0.02em;
                    font-weight: 600;
                ">PerÃ­odo de AvaliaÃ§Ã£o Encerrado</h3>
                
                <p style="
                    font-size: 0.9rem; 
                    line-height: 1.6; 
                    color: #5C534C; 
                    margin: 0 0 2rem 0;
                ">
                    Seu perÃ­odo de testes de 15 dias do <strong>Plano Elegance</strong> expirou. Para continuar aproveitando todas as automaÃ§Ãµes e facilidades da <strong>Gravity Tech</strong> no gerenciamento do seu salÃ£o, reative a sua conta.
                </p>
                
                <div style="display: flex; flex-direction: column; gap: 0.8rem;">
                    <button onclick="simulateUpgradeWhatsAppContact()" class="btn btn-primary" style="width: 100%; height: 45px; display: flex; align-items: center; justify-content: center; font-size: 0.85rem; font-weight: 600; border: none; cursor: pointer;">
                        Regularizar Assinatura (Falar no WhatsApp)
                    </button>
                    <button onclick="handleLogout()" class="btn btn-secondary" style="width: 100%; height: 45px; display: flex; align-items: center; justify-content: center; font-size: 0.85rem; cursor: pointer;">
                        Sair da Conta
                    </button>
                </div>
            </div>
        `;
        
        const mainEl = document.querySelector('.dash-content-body');
        if (mainEl) {
            mainEl.style.position = 'relative';
            mainEl.appendChild(lockEl);
        }
    }
    lockEl.style.display = 'flex';
}

function applyPlanFeatures(plan) {
    checkTrialStatus();
    // 1. Atualizar seletores de botÃµes na barra superior
    document.querySelectorAll('.plan-toggle-btn').forEach(btn => btn.classList.remove('active'));
    const activeBtn = document.getElementById(`toggle-p-${plan}`);
    if (activeBtn) activeBtn.classList.add('active');

    // 2. Atualizar textos de plano ativo no sidebar e stats
    const subtitleEl = document.getElementById('dash-active-plan-subtitle');
    const statPlanEl = document.getElementById('stat-plano-name');
    
    let planDisplayName = 'Elegance (Trial)';
    if (plan === 'essencial') planDisplayName = 'Essencial';
    else if (plan === 'elegance') planDisplayName = 'Elegance';
    else if (plan === 'diamond') planDisplayName = 'Diamond';
    
    subtitleEl.innerText = `Plano ${planDisplayName}`;
    statPlanEl.innerText = planDisplayName;

    // 3. Controlar visibilidade do banner de Trial de 15 Dias
    const trialBanner = document.getElementById('feedback-trial-banner');
    const trialIndicator = document.getElementById('trial-indicator');
    
    if (plan === 'elegance-trial') {
        trialBanner.style.display = 'flex';
        trialIndicator.style.display = 'flex';
    } else {
        trialBanner.style.display = 'none';
        trialIndicator.style.display = 'none';
    }

    // 4. Controlar Bloqueio Visual dos Menus Laterais (Sidebar)
    const menus = {
        'nav-catalogo': ['elegance-trial', 'elegance', 'diamond'],
        'nav-lojavirtual': ['diamond'],
        'nav-whatsapp': ['diamond']
    };

    Object.keys(menus).forEach(menuId => {
        const item = document.getElementById(menuId);
        const allowedPlans = menus[menuId];
        const isAllowed = allowedPlans.includes(plan);
        const lockSpan = item.querySelector('.lock-indicator-span');

        if (isAllowed) {
            item.classList.remove('locked');
            lockSpan.innerHTML = '';
        } else {
            item.classList.add('locked');
            lockSpan.innerHTML = `
                <svg class="lock-icon" viewBox="0 0 24 24">
                    <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>
                </svg>
            `;
        }
    });

    // 5. Controlar Visibilidade dos Containers de Recursos no ConteÃºdo
    updateFeatureVisibility(plan);
}

function updateFeatureVisibility(plan) {
    const activeTab = document.querySelector('.dash-nav-item.active').id.replace('nav-', '');
    
    // Elegance Check
    const hasElegance = ['elegance-trial', 'elegance', 'diamond'].includes(plan);
    // Diamond Check
    const hasDiamond = plan === 'diamond';

    // Para a aba atual, decide se mostra os fallbacks de bloqueio ou o conteÃºdo real
    document.querySelectorAll('.feature-container-elegance').forEach(el => {
        el.style.display = hasElegance ? 'block' : 'none';
    });
    document.querySelectorAll('.feature-lock-fallback-elegance').forEach(el => {
        el.style.display = hasElegance ? 'none' : 'block';
    });

    document.querySelectorAll('.feature-container-diamond').forEach(el => {
        el.style.display = hasDiamond ? 'block' : 'none';
    });
    document.querySelectorAll('.feature-lock-fallback-diamond').forEach(el => {
        el.style.display = hasDiamond ? 'none' : 'block';
    });
}

function switchDashboardTab(tabName) {
    const menuEl = document.getElementById(`nav-${tabName}`);

    // Toggle menu active state
    document.querySelectorAll('.dash-nav-item').forEach(el => el.classList.remove('active'));
    if (menuEl) menuEl.classList.add('active');

    // Toggle content visible state
    document.querySelectorAll('.dash-section').forEach(el => el.classList.remove('active'));
    document.getElementById(`dash-section-${tabName}`).classList.add('active');

    // Update Topbar Title
    const titles = {
        'resumo': 'Resumo Geral',
        'equipe': 'GestÃ£o da Equipe',
        'servicos': 'GestÃ£o de ServiÃ§os',
        'catalogo': 'CatÃ¡logo de Produtos',
        'lojavirtual': 'Loja Virtual & Carrinho',
        'whatsapp': 'AutomaÃ§Ã£o de WhatsApp'
    };
    
    document.getElementById('dash-section-title').innerText = titles[tabName] || 'Painel';

    // Roda inicializadores de simulador especÃ­ficos da aba
    if (tabName === 'catalogo') {
        renderCatalog();
    } else if (tabName === 'lojavirtual') {
        renderStore();
        renderCart();
        renderLoyalty();
    } else if (tabName === 'equipe') {
        renderStaff();
    } else if (tabName === 'servicos') {
        renderServices();
    } else if (tabName === 'resumo') {
        renderTestimonials();
        renderAgenda();
        renderStaff();
        renderServices();
        renderViews();
    }

    updateFeatureVisibility(activePlanState);
}


// =========================================================================
// 5. SIMULADORES E INTERAÃ‡Ã•ES INTERNAS
// =========================================================================

// A2. SIMULADOR DE EQUIPE
function renderStaff() {
    const key = getScopedKey('gravity_staff');
    let staff = JSON.parse(localStorage.getItem(key));
    if (!staff) {
        const user = FirebaseAuthSimulator.getCurrentUser();
        const isDemo = !user || user.email === 'admin@salao.com' || user.email === 'parceiro.google@gmail.com';
        if (isDemo) {
            staff = [
                { id: 'staff_1', name: "Ana Clara", specialty: "Hair Stylist", phone: "(11) 98888-7777" },
                { id: 'staff_2', name: "Juliana Reis", specialty: "Colorimetrista", phone: "(21) 97777-6666" },
                { id: 'staff_3', name: "Marcos Silva", specialty: "Creative Barber", phone: "(11) 96666-5555" }
            ];
        } else {
            staff = [];
        }
        localStorage.setItem(key, JSON.stringify(staff));
    }

    const gridEl = document.getElementById('staff-list-grid');
    if (gridEl) {
        if (staff.length === 0) {
            gridEl.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 2rem; color: var(--color-text-muted); font-size: 0.85rem;">Nenhum profissional cadastrado.</div>';
        } else {
            gridEl.innerHTML = staff.map(s => {
                const initials = s.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
                return `
                    <div class="staff-card">
                        <div class="staff-avatar-sim">${initials}</div>
                        <div class="staff-name-display">${s.name}</div>
                        <span class="staff-role-badge">${s.specialty}</span>
                        <div class="staff-phone-info">
                            <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24" style="margin-right: 2px; vertical-align: middle;"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>
                            ${s.phone}
                        </div>
                        <button onclick="handleRemoveStaff('${s.id}')" class="btn-remove-staff">Remover</button>
                    </div>
                `;
            }).join('');
        }
    }

    const selectEl = document.getElementById('book-staff');
    if (selectEl) {
        const prevValue = selectEl.value;
        selectEl.innerHTML = staff.map(s => `
            <option value="${s.name}">${s.name} (${s.specialty})</option>
        `).join('');
        if (staff.some(s => s.name === prevValue)) {
            selectEl.value = prevValue;
        }
    }
}

function handleAddStaff(event) {
    event.preventDefault();
    
    const key = getScopedKey('gravity_staff');
    let staff = JSON.parse(localStorage.getItem(key)) || [];
    
    // Check SaaS limits based on current active plan
    if (activePlanState === 'essencial' && staff.length >= 3) {
        showToast("Limite de plano atingido! O Plano Essencial permite cadastrar atÃ© 3 profissionais.", "error");
        requestUpgrade(); // Open upgrade modal automatically
        return;
    }
    
    const nameEl = document.getElementById('staff-name');
    const specialtyEl = document.getElementById('staff-specialty');
    const phoneEl = document.getElementById('staff-phone');
    
    const newMember = {
        id: 'staff_' + Math.random().toString(36).substr(2, 9),
        name: nameEl.value.trim(),
        specialty: specialtyEl.value.trim(),
        phone: phoneEl.value.trim()
    };
    
    staff.push(newMember);
    localStorage.setItem(key, JSON.stringify(staff));
    
    renderStaff();
    
    // Reset fields
    nameEl.value = '';
    specialtyEl.value = '';
    phoneEl.value = '';
    
    showToast("Profissional cadastrado com sucesso!", "success");
}

function handleRemoveStaff(staffId) {
    const key = getScopedKey('gravity_staff');
    let staff = JSON.parse(localStorage.getItem(key)) || [];
    staff = staff.filter(s => s.id !== staffId);
    localStorage.setItem(key, JSON.stringify(staff));
    renderStaff();
    showToast("Profissional removido da equipe.", "info");
}

// A3. SIMULADOR DE SERVIÃ‡OS
function renderServices() {
    const key = getScopedKey('gravity_services');
    let services = JSON.parse(localStorage.getItem(key));
    if (!services) {
        const user = FirebaseAuthSimulator.getCurrentUser();
        const isDemo = !user || user.email === 'admin@salao.com' || user.email === 'parceiro.google@gmail.com';
        if (isDemo) {
            services = [
                { id: 'service_1', name: "Corte Feminino Premium", price: 120.00, duration: 45, desc: "Corte estilizado sob medida com lavagem e secagem inclusas." },
                { id: 'service_2', name: "Escova & HidrataÃ§Ã£o de Ã“leo de Argan", price: 180.00, duration: 60, desc: "Tratamento profundo para brilho e maciez com secagem modeladora." },
                { id: 'service_3', name: "ColoraÃ§Ã£o Maison Elegance", price: 350.00, duration: 120, desc: "Tintura profissional de alta cobertura com produtos importados." },
                { id: 'service_4', name: "Terapia Capilar Reconstrutora", price: 220.00, duration: 90, desc: "ReconstruÃ§Ã£o e reposiÃ§Ã£o de massa capilar para fios fragilizados." }
            ];
        } else {
            services = [];
        }
        localStorage.setItem(key, JSON.stringify(services));
    }

    const gridEl = document.getElementById('services-list-grid');
    if (gridEl) {
        if (services.length === 0) {
            gridEl.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 2rem; color: var(--color-text-muted); font-size: 0.85rem;">Nenhum serviÃ§o de cabelo cadastrado.</div>';
        } else {
            gridEl.innerHTML = services.map(s => {
                return `
                    <div class="service-card">
                        <div class="service-card-header">
                            <div class="service-name-display">${s.name}</div>
                            <span class="service-price-badge">R$ ${parseFloat(s.price).toFixed(2)}</span>
                        </div>
                        <p class="service-desc-display">${s.desc}</p>
                        <div class="service-card-footer">
                            <span class="service-duration-badge">
                                <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" style="vertical-align: middle; margin-right: 2px;"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
                                ${s.duration} min
                            </span>
                            <button onclick="handleRemoveService('${s.id}')" class="btn-remove-service">Remover</button>
                        </div>
                    </div>
                `;
            }).join('');
        }
    }

    // Sincroniza com o seletor do agendamento rÃ¡pido
    const selectEl = document.getElementById('book-service');
    if (selectEl) {
        const prevValue = selectEl.value;
        selectEl.innerHTML = services.map(s => `
            <option value="${s.name}">${s.name} - R$ ${parseFloat(s.price).toFixed(2)}</option>
        `).join('');
        if (services.some(s => s.name === prevValue)) {
            selectEl.value = prevValue;
        }
    }
}

function handleAddService(event) {
    event.preventDefault();
    
    const key = getScopedKey('gravity_services');
    let services = JSON.parse(localStorage.getItem(key)) || [];
    
    // SaaS validation limits for Plan Essencial
    if (activePlanState === 'essencial' && services.length >= 4) {
        showToast("Limite de plano atingido! O Plano Essencial permite cadastrar atÃ© 4 serviÃ§os de cabelo.", "error");
        requestUpgrade(); // Open upgrade modal
        return;
    }
    
    const nameEl = document.getElementById('service-name');
    const priceEl = document.getElementById('service-price');
    const durationEl = document.getElementById('service-duration');
    const descEl = document.getElementById('service-desc');
    
    const newService = {
        id: 'service_' + Math.random().toString(36).substr(2, 9),
        name: nameEl.value.trim(),
        price: parseFloat(priceEl.value),
        duration: parseInt(durationEl.value, 10),
        desc: descEl.value.trim()
    };
    
    services.push(newService);
    localStorage.setItem(key, JSON.stringify(services));
    
    renderServices();
    
    // Reset fields
    nameEl.value = '';
    priceEl.value = '';
    durationEl.value = '';
    descEl.value = '';
    
    showToast("ServiÃ§o de cabelo cadastrado!", "success");
    
    // Atualiza a agenda e o faturamento
    renderAgenda();
}

function handleRemoveService(serviceId) {
    const key = getScopedKey('gravity_services');
    let services = JSON.parse(localStorage.getItem(key)) || [];
    services = services.filter(s => s.id !== serviceId);
    localStorage.setItem(key, JSON.stringify(services));
    renderServices();
    showToast("ServiÃ§o removido com sucesso.", "info");
    
    // Re-renderizar agenda para recalcular faturamento
    renderAgenda();
}

// A. SIMULADOR DE AGENDA
// (Utiliza getBookings() e saveBookings() para escopo de usuÃ¡rio)

function getTodayDateString() {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

function renderAgenda() {
    const listEl = document.getElementById('dashboard-agenda-list');
    if (!listEl) return;

    const currentBookings = getBookings();

    if (currentBookings.length === 0) {
        listEl.innerHTML = '<div class="agenda-empty">Sem agendamentos registrados.</div>';
        const countEl = document.getElementById('stat-agendamentos');
        if (countEl) countEl.innerText = 0;
        const revenueEl = document.getElementById('stat-faturamento');
        if (revenueEl) revenueEl.innerText = 'R$ 0';
        return;
    }

    // Ordenar cronologicamente: data crescente, depois horÃ¡rio crescente
    const sortedBookings = [...currentBookings].sort((a, b) => {
        const strA = `${a.date}T${a.time}`;
        const strB = `${b.date}T${b.time}`;
        if (strA < strB) return -1;
        if (strA > strB) return 1;
        return 0;
    });

    const todayStr = getTodayDateString();
    const filterEl = document.getElementById('agenda-filter');
    const filterVal = filterEl ? filterEl.value : 'today';

    let filteredBookings = sortedBookings;
    if (filterVal === 'today') {
        filteredBookings = sortedBookings.filter(b => b.date === todayStr);
    } else if (filterVal === 'future') {
        filteredBookings = sortedBookings.filter(b => b.date > todayStr);
    }

    if (filteredBookings.length === 0) {
        listEl.innerHTML = '<div class="agenda-empty">Sem agendamentos para este perÃ­odo.</div>';
    } else {
        listEl.innerHTML = filteredBookings.map((b) => {
            let displayDate = b.date;
            if (b.date) {
                const parts = b.date.split('-');
                if (parts.length === 3) {
                    displayDate = `${parts[2]}/${parts[1]}/${parts[0]}`;
                }
            }
            return `
                <div class="agenda-item" style="margin-bottom: 0.75rem;">
                    <div class="agenda-item-info" style="flex: 1;">
                        <h5 style="margin: 0; color: var(--color-text-main); font-weight: 600;">${b.client}</h5>
                        <p style="margin: 4px 0 0 0; color: var(--color-text);">${b.service} - c/ <strong>${b.staff}</strong></p>
                        <p style="margin: 4px 0 0 0; font-size: 0.75rem; color: var(--color-text-muted); display: flex; gap: 8px; flex-wrap: wrap;">
                            <span>ðŸ“… ${displayDate}</span>
                            <span>ðŸ“ž ${b.phone}</span>
                        </p>
                    </div>
                    <div class="agenda-actions-wrapper" style="display: flex; flex-direction: column; gap: 6px; align-items: flex-end;">
                        <div class="agenda-item-time">${b.time}</div>
                        <div style="display: flex; gap: 4px;">
                            <button onclick="openRescheduleModal('${b.id}')" class="btn-agenda-edit" title="Remarcar HorÃ¡rio">Remarcar</button>
                            <button onclick="handleCancelBooking('${b.id}')" class="btn-agenda-cancel" title="Cancelar Agendamento">Cancelar</button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Atualiza estatÃ­sticas globais do dashboard
    const countEl = document.getElementById('stat-agendamentos');
    if (countEl) countEl.innerText = currentBookings.length;

    // CÃ¡lculo dinÃ¢mico do faturamento baseado nos preÃ§os reais dos serviÃ§os cadastrados
    const services = JSON.parse(localStorage.getItem(getScopedKey('gravity_services'))) || [];
    let totalRevenue = 0;
    currentBookings.forEach(b => {
        const serviceObj = services.find(s => s.name === b.service);
        if (serviceObj) {
            totalRevenue += parseFloat(serviceObj.price);
        } else {
            // Fallback para agendamentos antigos ou padrÃ£o
            if (b.service.includes("Corte")) totalRevenue += 120;
            else if (b.service.includes("Escova")) totalRevenue += 180;
            else if (b.service.includes("ColoraÃ§Ã£o")) totalRevenue += 350;
            else if (b.service.includes("Terapia")) totalRevenue += 220;
            else totalRevenue += 100;
        }
    });

    const revenueEl = document.getElementById('stat-faturamento');
    if (revenueEl) {
        revenueEl.innerText = `R$ ${totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
    }
}

function handleNewBooking(event) {
    event.preventDefault();
    
    const client = document.getElementById('book-client').value;
    const phone = document.getElementById('book-phone').value;
    const service = document.getElementById('book-service').value;
    const staff = document.getElementById('book-staff').value;
    const date = document.getElementById('book-date').value;
    const time = document.getElementById('book-time').value;

    const id = 'book_' + Math.random().toString(36).substr(2, 9);
    const newBooking = { id, client, phone, service, staff, date, time };
    
    const currentBookings = getBookings();
    currentBookings.unshift(newBooking);
    saveBookings(currentBookings);
    
    renderAgenda();
    showToast("Agendamento online efetuado!", "success");
    
    // Reseta form
    document.getElementById('dashboard-booking-form').reset();
}

function openRescheduleModal(bookingId) {
    const currentBookings = getBookings();
    const booking = currentBookings.find(b => b.id === bookingId);
    if (!booking) return;

    // Popula select de serviÃ§os do modal
    const serviceSelect = document.getElementById('edit-book-service');
    if (serviceSelect) {
        const services = JSON.parse(localStorage.getItem(getScopedKey('gravity_services'))) || [];
        serviceSelect.innerHTML = services.map(s => `
            <option value="${s.name}">${s.name} - R$ ${parseFloat(s.price).toFixed(2)}</option>
        `).join('');
    }

    // Popula select de especialistas do modal
    const staffSelect = document.getElementById('edit-book-staff');
    if (staffSelect) {
        const staff = JSON.parse(localStorage.getItem(getScopedKey('gravity_staff'))) || [];
        staffSelect.innerHTML = staff.map(s => `
            <option value="${s.name}">${s.name} (${s.specialty})</option>
        `).join('');
    }

    // Preenche campos do formulÃ¡rio
    document.getElementById('edit-booking-id').value = booking.id;
    document.getElementById('edit-book-client').value = booking.client;
    document.getElementById('edit-book-phone').value = booking.phone;
    if (serviceSelect) serviceSelect.value = booking.service;
    if (staffSelect) staffSelect.value = booking.staff;
    document.getElementById('edit-book-date').value = booking.date;
    document.getElementById('edit-book-time').value = booking.time;

    // Exibe o modal overlay
    document.getElementById('reschedule-modal').style.display = 'flex';
}

function closeRescheduleModal() {
    document.getElementById('reschedule-modal').style.display = 'none';
    document.getElementById('reschedule-form').reset();
}

function handleSaveReschedule(event) {
    event.preventDefault();
    const id = document.getElementById('edit-booking-id').value;
    const client = document.getElementById('edit-book-client').value;
    const phone = document.getElementById('edit-book-phone').value;
    const service = document.getElementById('edit-book-service').value;
    const staff = document.getElementById('edit-book-staff').value;
    const date = document.getElementById('edit-book-date').value;
    const time = document.getElementById('edit-book-time').value;

    const currentBookings = getBookings();
    const bookingIndex = currentBookings.findIndex(b => b.id === id);
    if (bookingIndex !== -1) {
        currentBookings[bookingIndex] = { id, client, phone, service, staff, date, time };
        saveBookings(currentBookings);
        closeRescheduleModal();
        renderAgenda();
        showToast("Agendamento atualizado com sucesso!", "success");
    } else {
        showToast("Erro ao remarcar compromisso.", "error");
    }
}

function handleCancelBooking(bookingId) {
    const currentBookings = getBookings();
    const booking = currentBookings.find(b => b.id === bookingId);
    if (!booking) return;

    if (confirm(`Tem certeza de que deseja cancelar o agendamento de ${booking.client}?`)) {
        const filtered = currentBookings.filter(b => b.id !== bookingId);
        saveBookings(filtered);
        renderAgenda();
        showToast("Agendamento cancelado com sucesso.", "info");
    }
}

// =========================================================================
// DEPOIMENTOS DE CLIENTES COM MODERAÃ‡ÃƒO (Plano Elegance)
// =========================================================================
function getTestimonials() {
    const key = getScopedKey('gravity_testimonials');
    let list = JSON.parse(localStorage.getItem(key));
    if (!list) {
        const user = FirebaseAuthSimulator.getCurrentUser();
        const isDemo = !user || user.email === 'admin@salao.com' || user.email === 'parceiro.google@gmail.com';
        if (isDemo) {
            list = [
                {
                    id: 'test_1',
                    author: 'Luciana Mendes',
                    rating: 5,
                    ratingText: 'AVALIAÃ‡ÃƒO EXCELENTE',
                    text: 'O corte feito pela Ana Clara transformou a minha autoestima. O salÃ£o tem um clima maravilhoso, atendimento nota dez!'
                },
                {
                    id: 'test_2',
                    author: 'Gabriela Fonseca',
                    rating: 5,
                    ratingText: 'AVALIAÃ‡ÃƒO EXCELENTE',
                    text: 'Uso o agendamento online e Ã© super prÃ¡tico. NÃ£o perco tempo no telefone. A coloraÃ§Ã£o ficou exatamente do jeito que eu queria.'
                },
                {
                    id: 'test_3',
                    author: 'Amanda Costa',
                    rating: 2,
                    ratingText: 'AVALIAÃ‡ÃƒO RUIM/REGULAR',
                    text: 'O atendimento atrasou 20 minutos e a escova nÃ£o durou nada. Fiquei um pouco decepcionada com a experiÃªncia.'
                },
                {
                    id: 'test_4',
                    author: 'PatrÃ­cia Alencar',
                    rating: 5,
                    ratingText: 'AVALIAÃ‡ÃƒO EXCELENTE',
                    text: 'Melhor salÃ£o de beleza da cidade. A qualidade dos produtos usados no meu cabelo Ã© notÃ³ria. Recomendo muito!'
                }
            ];
        } else {
            list = [];
        }
        localStorage.setItem(key, JSON.stringify(list));
    }
    return list;
}

function renderTestimonials() {
    const container = document.getElementById('dashboard-testimonials-list');
    if (!container) return;

    const list = getTestimonials();

    if (list.length === 0) {
        container.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 2rem; color: var(--color-text-muted); font-size: 0.85rem;">Nenhum depoimento disponÃ­vel.</div>';
        return;
    }

    container.innerHTML = list.map(t => {
        const starsHtml = 'â˜…'.repeat(t.rating) + 'â˜†'.repeat(5 - t.rating);
        const ratingColor = t.rating >= 4 ? 'var(--color-bronze)' : '#ff6b6b';
        return `
            <div class="testimonial-item" style="display: flex; flex-direction: column; justify-content: space-between; position: relative; height: 100%;">
                <div>
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem; gap: 0.5rem;">
                        <span class="testimonial-rating" style="letter-spacing: 0.05em; font-weight:600; font-size:0.75rem; color: ${ratingColor};">${t.ratingText}</span>
                        <span style="color: var(--color-gold); font-size: 0.8rem; letter-spacing: 1px;">${starsHtml}</span>
                    </div>
                    <p class="testimonial-text" style="margin-bottom: 1rem; font-style: italic;">"${t.text}"</p>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border-color); padding-top: 0.75rem; margin-top: auto; gap: 0.5rem;">
                    <span class="testimonial-author" style="font-weight: 500; font-size: 0.85rem;">${t.author}</span>
                    <button onclick="handleDeleteTestimonial('${t.id}')" class="btn-delete-testimonial" style="background: none; border: none; color: #ff6b6b; cursor: pointer; font-size: 0.7rem; display: flex; align-items: center; gap: 4px; padding: 4px 8px; border-radius: 4px; transition: background 0.2s; border: 1px solid rgba(255, 107, 107, 0.2);" onmouseover="this.style.backgroundColor='rgba(255, 107, 107, 0.1)'" onmouseout="this.style.backgroundColor='transparent'">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display: inline-block; vertical-align: middle;"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                        Remover
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function handleDeleteTestimonial(id) {
    let list = getTestimonials();
    const testimonial = list.find(t => t.id === id);
    if (!testimonial) return;

    if (confirm(`Tem certeza de que deseja remover o depoimento de ${testimonial.author}?`)) {
        list = list.filter(t => t.id !== id);
        const key = getScopedKey('gravity_testimonials');
        localStorage.setItem(key, JSON.stringify(list));
        renderTestimonials();
        showToast("Depoimento excluÃ­do com sucesso.", "info");
    }
}

// Inicializa a agenda e o estado da aplicaÃ§Ã£o
window.addEventListener('DOMContentLoaded', () => {
    initApp();
    renderStaff();
    renderServices();
    renderTestimonials();
    renderViews();
    setTimeout(renderAgenda, 100);
});


// B. VITRINE E PRODUTOS (Plano Elegance)
function getCatalogProducts() {
    const key = getScopedKey('gravity_catalog_products');
    let prods = JSON.parse(localStorage.getItem(key));
    if (!prods) {
        const user = FirebaseAuthSimulator.getCurrentUser();
        const isDemo = !user || user.email === 'admin@salao.com' || user.email === 'parceiro.google@gmail.com';
        if (isDemo) {
            prods = [
                { id: 'prod_1', name: "Ã“leo Reparador Elegance com Argan", price: 89.90, desc: "Finalizador premium para nutriÃ§Ã£o profunda e brilho espelhado.", type: "oil", status: "in" },
                { id: 'prod_2', name: "Shampoo Caviar Recovery", price: 119.00, desc: "ReconstruÃ§Ã£o absoluta de fios danificados por quÃ­micas e calor.", type: "shampoo", status: "in" },
                { id: 'prod_3', name: "MÃ¡scara Termo-Ativa Silk Gold", price: 149.90, desc: "Tratamento profundo para hidrataÃ§Ã£o intensa e alinhamento dos fios.", type: "mask", status: "in" }
            ];
        } else {
            prods = [];
        }
        localStorage.setItem(key, JSON.stringify(prods));
    }
    return prods;
}

function getProductIconSVG(type) {
    if (type === 'oil') {
        return `<svg viewBox="0 0 24 24" class="admin-product-svg">
            <rect x="7" y="9" width="10" height="12" rx="2" stroke="currentColor" stroke-width="1.5" fill="none"/>
            <path d="M10 9V5h4v4" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M9 5h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            <circle cx="12" cy="15" r="2" stroke="currentColor" stroke-width="1.5" fill="none"/>
            <path d="M12 17v-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>`;
    } else if (type === 'shampoo') {
        return `<svg viewBox="0 0 24 24" class="admin-product-svg">
            <path d="M8 8V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/>
            <rect x="6" y="8" width="12" height="13" rx="3" stroke="currentColor" stroke-width="1.5" fill="none"/>
            <path d="M6 12h12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            <path d="M10 16h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>`;
    } else { // mask (pote)
        return `<svg viewBox="0 0 24 24" class="admin-product-svg">
            <path d="M4 8h16v3H4z" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linejoin="round"/>
            <path d="M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
            <ellipse cx="12" cy="6" rx="6" ry="2" stroke="currentColor" stroke-width="1.5" fill="none"/>
            <path d="M8 15h8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>`;
    }
}

function getMockProductIconSVG(type) {
    if (type === 'oil') {
        return `<svg viewBox="0 0 24 24" class="mock-prod-icon-svg">
            <rect x="7" y="9" width="10" height="12" rx="2" />
            <path d="M10 9V5h4v4" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M9 5h6" stroke-linecap="round"/>
            <circle cx="12" cy="15" r="2" />
            <path d="M12 17v-4" stroke-linecap="round"/>
        </svg>`;
    } else if (type === 'shampoo') {
        return `<svg viewBox="0 0 24 24" class="mock-prod-icon-svg">
            <path d="M8 8V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" stroke-linecap="round"/>
            <rect x="6" y="8" width="12" height="13" rx="3" />
            <path d="M6 12h12" stroke-linecap="round"/>
            <path d="M10 16h4" stroke-linecap="round"/>
        </svg>`;
    } else {
        return `<svg viewBox="0 0 24 24" class="mock-prod-icon-svg">
            <path d="M4 8h16v3H4z" stroke-linejoin="round"/>
            <path d="M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8" stroke-linecap="round" stroke-linejoin="round"/>
            <ellipse cx="12" cy="6" rx="6" ry="2" />
            <path d="M8 15h8" stroke-linecap="round"/>
        </svg>`;
    }
}

function renderCatalog() {
    const gridEl = document.getElementById('catalog-products-list');
    if (!gridEl) return;

    const products = getCatalogProducts();
    const currentAccent = getCatalogAccentColor();
    const currentLayout = getCatalogLayout();
    const currentShape = getCatalogButtonShape();

    // Sync Customizer Selectors in UI
    document.querySelectorAll('#accent-opt-gold, #accent-opt-bronze, #accent-opt-dark, #accent-opt-red').forEach(el => el.classList.remove('active'));
    let optId = 'accent-opt-gold';
    if (currentAccent === '#9A7B56') optId = 'accent-opt-bronze';
    else if (currentAccent === '#333333') optId = 'accent-opt-dark';
    else if (currentAccent === '#8C2D19') optId = 'accent-opt-red';
    const optEl = document.getElementById(optId);
    if (optEl) optEl.classList.add('active');

    document.querySelectorAll('#btn-layout-grid, #btn-layout-list').forEach(el => el.classList.remove('active'));
    const layoutBtn = document.getElementById(`btn-layout-${currentLayout}`);
    if (layoutBtn) layoutBtn.classList.add('active');

    document.querySelectorAll('#btn-shape-rounded, #btn-shape-pill, #btn-shape-sharp').forEach(el => el.classList.remove('active'));
    const shapeBtn = document.getElementById(`btn-shape-${currentShape}`);
    if (shapeBtn) shapeBtn.classList.add('active');

    if (products.length === 0) {
        gridEl.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 2rem; color: var(--color-text-muted); font-size: 0.85rem;">Nenhum produto cadastrado no catÃ¡logo.</div>';
    } else {
        gridEl.innerHTML = products.map(p => {
            const isOutOfStock = p.status === 'out';
            const imgHtml = p.image ? `<img src="${p.image}" class="product-img-uploaded" alt="${p.name}">` : getProductIconSVG(p.type);
            return `
                <div class="product-card">
                    <div class="product-img-svg-wrapper">
                        ${imgHtml}
                    </div>
                    <div class="product-info">
                        <h4 class="product-title">${p.name}</h4>
                        <p class="product-card-desc">${p.desc}</p>
                        <div class="product-card-badge-row">
                            ${isOutOfStock ? '<span class="badge-stock-out">Esgotado</span>' : '<span class="badge-stock-in">DisponÃ­vel</span>'}
                        </div>
                        <div class="product-card-footer">
                            <span class="product-price">R$ ${parseFloat(p.price).toFixed(2)}</span>
                            <button onclick="handleRemoveCatalogProduct('${p.id}')" class="btn-remove-product">Remover</button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Render client site preview inside website browser simulator
    renderMockWebsite();
}

function renderMockWebsite() {
    const previewEl = document.getElementById('mock-catalog-website-body');
    if (!previewEl) return;

    const products = getCatalogProducts();
    const currentLayout = getCatalogLayout();
    const currentAccent = getCatalogAccentColor();
    const currentShape = getCatalogButtonShape();
    const layoutClass = currentLayout === 'grid' ? 'mock-catalog-grid' : 'mock-catalog-list';
    
    let btnStyle = `background-color: ${currentAccent}; color: #ffffff; border: none;`;
    if (currentShape === 'rounded') {
        btnStyle += ' border-radius: 4px;';
    } else if (currentShape === 'pill') {
        btnStyle += ' border-radius: 20px;';
    } else {
        btnStyle += ' border-radius: 0;';
    }

    if (products.length === 0) {
        previewEl.innerHTML = '<div style="text-align: center; padding: 2rem; color: #888; font-size: 0.75rem;">Nenhum produto cadastrado na vitrine.</div>';
        return;
    }

    previewEl.innerHTML = `
        <div class="${layoutClass}">
            ${products.map(p => {
                const isOutOfStock = p.status === 'out';
                const buttonText = isOutOfStock ? 'Esgotado' : 'Comprar';
                const buttonDisabled = isOutOfStock ? 'disabled style="background-color: #cccccc; color: #888888; cursor: not-allowed;"' : `style="${btnStyle}"`;
                const imgHtml = p.image ? `<img src="${p.image}" class="mock-prod-img-uploaded" alt="${p.name}">` : getMockProductIconSVG(p.type);
                return `
                    <div class="mock-prod-card">
                        <div class="mock-prod-img-container">
                            ${imgHtml}
                        </div>
                        <div class="mock-prod-info">
                            <span class="mock-prod-title" style="margin-bottom: 0.2rem; font-size: 0.7rem; font-weight: 600;">${p.name}</span>
                            <span class="mock-prod-price" style="color: ${currentAccent}; font-size: 0.75rem; font-weight: 700; margin-bottom: 0.3rem;">R$ ${parseFloat(p.price).toFixed(2)}</span>
                            ${isOutOfStock ? '<span style="color: #b02a37; font-size: 0.55rem; font-weight: bold; margin-bottom: 0.4rem;">Esgotado</span>' : ''}
                            <button class="mock-prod-btn" ${buttonDisabled}>${buttonText}</button>
                        </div>
                    </div>
                `;
            }).join('')}
        </div>
    `;
}

function setCatalogAccentColor(color) {
    const key = getScopedKey('gravity_catalog_accent');
    localStorage.setItem(key, color);
    
    document.querySelectorAll('#accent-opt-gold, #accent-opt-bronze, #accent-opt-dark, #accent-opt-red').forEach(el => el.classList.remove('active'));
    
    let optId = 'accent-opt-gold';
    if (color === '#9A7B56') optId = 'accent-opt-bronze';
    else if (color === '#333333') optId = 'accent-opt-dark';
    else if (color === '#8C2D19') optId = 'accent-opt-red';
    
    const optEl = document.getElementById(optId);
    if (optEl) optEl.classList.add('active');

    renderMockWebsite();
    showToast("Tema de cor atualizado no site do salÃ£o!", "success");
}

function setCatalogLayout(layout) {
    const key = getScopedKey('gravity_catalog_layout');
    localStorage.setItem(key, layout);

    document.querySelectorAll('#btn-layout-grid, #btn-layout-list').forEach(el => el.classList.remove('active'));
    
    const activeBtn = document.getElementById(`btn-layout-${layout}`);
    if (activeBtn) activeBtn.classList.add('active');

    renderMockWebsite();
    showToast("Layout do catÃ¡logo alterado no site!", "success");
}

function setCatalogButtonShape(shape) {
    const key = getScopedKey('gravity_catalog_shape');
    localStorage.setItem(key, shape);

    document.querySelectorAll('#btn-shape-rounded, #btn-shape-pill, #btn-shape-sharp').forEach(el => el.classList.remove('active'));
    
    const activeBtn = document.getElementById(`btn-shape-${shape}`);
    if (activeBtn) activeBtn.classList.add('active');

    renderMockWebsite();
    showToast("Estilo dos botÃµes alterado no site!", "success");
}

function compressAndResizeImage(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = function(event) {
            const img = new Image();
            img.src = event.target.result;
            img.onload = function() {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                
                const maxDim = 300;
                let width = img.width;
                let height = img.height;
                
                if (width > height) {
                    if (width > maxDim) {
                        height = Math.round((height * maxDim) / width);
                        width = maxDim;
                    }
                } else {
                    if (height > maxDim) {
                        width = Math.round((width * maxDim) / height);
                        height = maxDim;
                    }
                }
                
                canvas.width = width;
                canvas.height = height;
                ctx.drawImage(img, 0, 0, width, height);
                
                const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
                resolve(dataUrl);
            };
            img.onerror = function(err) {
                reject(err);
            };
        };
        reader.onerror = function(err) {
            reject(err);
        };
    });
}

async function handleAddCatalogProduct(event) {
    event.preventDefault();
    
    let products = getCatalogProducts();
    
    // SaaS Plan limit check: Elegance plan permits up to 6 products
    if (activePlanState === 'elegance' && products.length >= 6) {
        showToast("Limite atingido! O Plano Elegance permite cadastrar atÃ© 6 produtos.", "error");
        requestUpgrade();
        return;
    }
    
    const nameEl = document.getElementById('catalog-product-name');
    const priceEl = document.getElementById('catalog-product-price');
    const descEl = document.getElementById('catalog-product-desc');
    const typeEl = document.getElementById('catalog-product-type');
    const statusEl = document.getElementById('catalog-product-status');
    const fileEl = document.getElementById('catalog-product-file');
    
    let imageBase64 = null;
    
    if (fileEl && fileEl.files && fileEl.files[0]) {
        try {
            showToast("Processando e compactando imagem...", "info");
            imageBase64 = await compressAndResizeImage(fileEl.files[0]);
        } catch (e) {
            console.error("Erro ao compactar imagem", e);
            showToast("Erro ao processar imagem. Usando Ã­cone padrÃ£o.", "warning");
        }
    }
    
    const newProduct = {
        id: 'prod_' + Math.random().toString(36).substr(2, 9),
        name: nameEl.value.trim(),
        price: parseFloat(priceEl.value),
        desc: descEl.value.trim(),
        type: typeEl.value,
        status: statusEl.value,
        image: imageBase64
    };
    
    products.push(newProduct);
    const key = getScopedKey('gravity_catalog_products');
    localStorage.setItem(key, JSON.stringify(products));
    
    renderCatalog();
    
    nameEl.value = '';
    priceEl.value = '';
    descEl.value = '';
    if (fileEl) fileEl.value = '';
    
    showToast("Produto adicionado ao catÃ¡logo!", "success");
    
    // Sync with Diamond Store
    renderStore();
    renderCart();
}

function handleRemoveCatalogProduct(productId) {
    let products = getCatalogProducts();
    products = products.filter(p => p.id !== productId);
    const key = getScopedKey('gravity_catalog_products');
    localStorage.setItem(key, JSON.stringify(products));
    
    renderCatalog();
    showToast("Produto removido do catÃ¡logo.", "info");
    
    // Sync with Diamond Store
    renderStore();
    
    // Clean removed item from cart if present
    cart = cart.filter(item => item.id !== productId);
    renderCart();
}




// D. LOJA VIRTUAL COM CHECKOUT (Plano Diamond)
let cart = [];

function renderStore() {
    const gridEl = document.getElementById('store-products-list');
    if (!gridEl) return;

    const products = getCatalogProducts();

    if (products.length === 0) {
        gridEl.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 2rem; color: var(--color-text-muted); font-size: 0.85rem;">Nenhum produto cadastrado na loja.</div>';
        return;
    }

    gridEl.innerHTML = products.map(p => {
        const isOutOfStock = p.status === 'out';
        const buttonText = isOutOfStock ? 'Esgotado' : 'Adicionar ao Carrinho';
        const buttonDisabled = isOutOfStock ? 'disabled style="background-color: #cccccc; color: #888888; cursor: not-allowed;"' : '';
        const imgHtml = p.image ? `<img src="${p.image}" class="product-img-uploaded" alt="${p.name}">` : getProductIconSVG(p.type);
        return `
            <div class="product-card">
                <div class="product-img-svg-wrapper">
                    ${imgHtml}
                </div>
                <div class="product-info">
                    <h4 class="product-title">${p.name}</h4>
                    <p class="product-card-desc">${p.desc}</p>
                    <div class="product-card-badge-row" style="margin-bottom: 1rem;">
                        ${isOutOfStock ? '<span class="badge-stock-out">Esgotado</span>' : '<span class="badge-stock-in">DisponÃ­vel</span>'}
                    </div>
                    <div class="product-price">R$ ${parseFloat(p.price).toFixed(2)}</div>
                    <button onclick="addToCart('${p.id}')" class="btn btn-primary btn-add-cart" ${buttonDisabled}>${buttonText}</button>
                </div>
            </div>
        `;
    }).join('');
}

function addToCart(productId) {
    const products = getCatalogProducts();
    const prod = products.find(p => p.id === productId);
    if (!prod) return;

    if (prod.status === 'out') {
        showToast("Produto esgotado!", "error");
        return;
    }

    cart.push(prod);
    renderCart();
    showToast(`${prod.name} adicionado ao carrinho!`, "success");
}

function renderCart() {
    const cartList = document.getElementById('store-cart-list');
    const totalValEl = document.getElementById('cart-total-value');
    const btnCheckout = document.getElementById('btn-checkout');
    
    if (!cartList) return;

    if (cart.length === 0) {
        cartList.innerHTML = '<div class="cart-empty">Nenhum produto no carrinho.</div>';
        totalValEl.innerText = "R$ 0,00";
        btnCheckout.disabled = true;
        return;
    }

    cartList.innerHTML = cart.map(item => `
        <div class="cart-item">
            <span>${item.name}</span>
            <strong>R$ ${item.price.toFixed(2)}</strong>
        </div>
    `).join('');

    const total = cart.reduce((acc, item) => acc + item.price, 0);
    totalValEl.innerText = `R$ ${total.toFixed(2)}`;
    btnCheckout.disabled = false;
}

function handleStoreCheckout() {
    showToast("Processando pagamento via Gateway da Gravity Tech...", "info");
    setTimeout(() => {
        showToast("Pagamento de R$ " + cart.reduce((acc, item) => acc + item.price, 0).toFixed(2) + " confirmado com sucesso!", "success");
        cart = [];
        renderCart();
        triggerConfettiAnimation();
    }, 1500);
}


// E. PROGRAMA DE FIDELIDADE (Plano Diamond)
function addLoyaltyStamp() {
    let current = getLoyaltyStamps();
    if (current >= 10) {
        current = 0; // Reset
        saveLoyaltyStamps(current);
        showToast("CartÃ£o fidelidade reiniciado!", "info");
    } else {
        current++;
        saveLoyaltyStamps(current);
        showToast(`Selo adicionado! (${current}/10)`, "success");
        if (current === 10) {
            showToast("âœ¨ ParabÃ©ns! Cliente ganhou 1 hidrataÃ§Ã£o gratuita! âœ¨", "success");
            triggerConfettiAnimation();
        }
    }

    const stampGrid = document.getElementById('loyalty-stamp-grid');
    if (stampGrid) {
        stampGrid.innerHTML = Array.from({ length: 10 }, (_, i) => {
            const num = i + 1;
            const isActive = num <= current;
            return `<div class="stamp-slot ${isActive ? 'active' : ''}">${isActive ? 'âœ“' : num}</div>`;
        }).join('');
    }
}


// F. AUTOMAÃ‡ÃƒO DE WHATSAPP (Plano Diamond)
function sendWaAutomation(type) {
    const waChatBox = document.getElementById('wa-chat-box');
    if (!waChatBox) return;

    let msgContent = "";
    if (type === 'confirm') {
        msgContent = "ðŸ“± *ConfirmaÃ§Ã£o de Agendamento*:\n\nOlÃ¡ Gabriela, seu horÃ¡rio estÃ¡ marcado para amanhÃ£ Ã s 14:00 c/ Ana Clara. Confirma sua presenÃ§a respondendo SIM.";
    } else if (type === 'promo') {
        msgContent = "âœ¨ *Mimos da Semana no SalÃ£o*:\n\nTratamento de Queratina com 25% de desconto especial apenas nesta quarta-feira! Agende seu horÃ¡rio pelo link.";
    }

    const timeString = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    const msgHtml = `
        <div class="wa-message wa-msg-sent">
            ${msgContent.replace(/\n/g, '<br>')}
            <div class="wa-time">${timeString}</div>
        </div>
    `;

    waChatBox.insertAdjacentHTML('beforeend', msgHtml);
    waChatBox.scrollTop = waChatBox.scrollHeight;
    showToast("RobÃ´ disparou mensagem automÃ¡tica via WhatsApp!", "success");
}


// =========================================================================
// 6. COLETA DE FEEDBACK DO TESTE DE 15 DIAS (PLAN ELEGANCE)
// =========================================================================

function openFeedbackModal() {
    document.getElementById('feedback-modal').style.display = 'flex';
}

function closeFeedbackModal() {
    document.getElementById('feedback-modal').style.display = 'none';
}

// Upgrade Plan Request Flow
function requestUpgrade() {
    document.getElementById('upgrade-modal').style.display = 'flex';
}

function closeUpgradeModal() {
    document.getElementById('upgrade-modal').style.display = 'none';
}

function simulateUpgradeWhatsAppContact() {
    closeUpgradeModal();
    const user = FirebaseAuthSimulator.getCurrentUser();
    const salonName = user ? user.salonName : 'Meu SalÃ£o';
    const planName = user ? user.plan.toUpperCase() : 'BÃSICO';
    const msg = `OlÃ¡ equipe Gravity Tech! Sou proprietÃ¡rio do ${salonName} e estou usando o plano ${planName}. Gostaria de solicitar informaÃ§Ãµes sobre o upgrade do meu painel.`;
    
    showToast("Direcionando para o WhatsApp da Gravity Tech...", "info");
    
    setTimeout(() => {
        alert(`[SIMULADOR WHATSAPP] Enviando mensagem para Gravity Tech:\n\n"${msg}"`);
        showToast("Mensagem de solicitaÃ§Ã£o enviada Ã  Gravity Tech!", "success");
    }, 1200);
}

let activeRatingScore = 0;

function setRatingStars(stars) {
    activeRatingScore = stars;
    document.getElementById('feedback-stars-value').value = stars;

    // Atualiza estrelas na interface
    document.querySelectorAll('.rating-container .star').forEach((star, idx) => {
        if (idx < stars) {
            star.classList.add('active');
        } else {
            star.classList.remove('active');
        }
    });
}

function submitFeedbackForm(event) {
    event.preventDefault();
    
    const stars = activeRatingScore;
    const comment = document.getElementById('feedback-comment').value;

    if (stars === 0) {
        showToast("Por favor, selecione uma nota de 1 a 5 estrelas.", "error");
        return;
    }

    // Salva feedback local
    const key = getScopedKey('gravity_feedbacks');
    const feedbacks = JSON.parse(localStorage.getItem(key)) || [];
    feedbacks.push({
        salon: FirebaseAuthSimulator.getCurrentUser()?.salonName || 'SalÃ£o de Testes',
        email: FirebaseAuthSimulator.getCurrentUser()?.email || 'teste@email.com',
        rating: stars,
        comment: comment,
        date: new Date().toISOString()
    });
    localStorage.setItem(key, JSON.stringify(feedbacks));

    closeFeedbackModal();
    showToast("Feedback enviado com sucesso! Obrigado!", "success");
    
    // AnimaÃ§Ã£o de sucesso premium
    triggerConfettiAnimation();

    // Opcional: altera o banner apÃ³s responder
    const banner = document.getElementById('feedback-trial-banner');
    if (banner) {
        banner.innerHTML = `
            <div class="feedback-banner-content" style="width:100%; justify-content:center; text-align:center;">
                <span class="feedback-badge" style="background-color: var(--color-gold); color: #fff; margin-right: 12px; font-weight:600;">âœ“ AVALIADO</span>
                <h4>Obrigado pelo seu feedback! A equipe Gravity Tech agradece sua colaboraÃ§Ã£o.</h4>
            </div>
        `;
    }
}


// =========================================================================
// 7. TOAST NOTIFICATIONS
// =========================================================================

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type === 'success' ? 'toast-success' : ''}`;
    
    let iconSvg = '';
    if (type === 'success') {
        iconSvg = `<svg width="18" height="18" fill="#10b981" viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>`;
    } else if (type === 'error') {
        iconSvg = `<svg width="18" height="18" fill="#ff6b6b" viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>`;
    } else {
        iconSvg = `<svg width="18" height="18" fill="#C5A880" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>`;
    }

    toast.innerHTML = `
        ${iconSvg}
        <span>${message}</span>
    `;

    container.appendChild(toast);

    // Remove toast after 3.5 seconds
    setTimeout(() => {
        toast.style.animation = 'toastSlideIn 0.3s ease reverse forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}


// =========================================================================
// 8. CANVAS DE CONFETI PARA CELEBRAÃ‡ÃƒO PREMIUM
// =========================================================================

function triggerConfettiAnimation() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let particles = [];
    const colors = ['#C5A880', '#8E7355', '#2C2520', '#FAF7F2', '#EAE0D5'];

    // Generate particles
    for (let i = 0; i < 150; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height - canvas.height,
            r: Math.random() * 6 + 4,
            d: Math.random() * canvas.height,
            color: colors[Math.floor(Math.random() * colors.length)],
            tilt: Math.random() * 10 - 5,
            tiltAngleIncremental: Math.random() * 0.07 + 0.02,
            tiltAngle: 0
        });
    }

    let animationFrameId;
    let duration = 0;

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        let active = false;
        particles.forEach(p => {
            p.tiltAngle += p.tiltAngleIncremental;
            p.y += (Math.cos(p.d) + 3 + p.r / 2) / 2;
            p.x += Math.sin(p.tiltAngle);
            p.tilt = Math.sin(p.tiltAngle - p.r/2) * 15;

            if (p.y < canvas.height) {
                active = true;
            }

            ctx.beginPath();
            ctx.lineWidth = p.r;
            ctx.strokeStyle = p.color;
            ctx.moveTo(p.x + p.tilt + p.r/2, p.y);
            ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r/2);
            ctx.stroke();
        });

        duration++;
        
        // Stop animation after 200 frames or if all out of bounds
        if (active && duration < 220) {
            animationFrameId = requestAnimationFrame(draw);
        } else {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            cancelAnimationFrame(animationFrameId);
        }
    }

    draw();
}

// Garante o redimensionamento do canvas
window.addEventListener('resize', () => {
    const canvas = document.getElementById('confetti-canvas');
    if (canvas) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
});

