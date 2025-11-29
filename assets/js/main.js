// Mock Wallet Connection
const Wallet = {
    isConnected: false,
    address: null,

    connect: function () {
        // Simulate connection delay
        return new Promise((resolve) => {
            setTimeout(() => {
                this.isConnected = true;
                this.address = "0x" + Array(40).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join('');
                localStorage.setItem('walletConnected', 'true');
                localStorage.setItem('walletAddress', this.address);
                resolve(this.address);
            }, 1000);
        });
    },

    disconnect: function () {
        this.isConnected = false;
        this.address = null;
        localStorage.removeItem('walletConnected');
        localStorage.removeItem('walletAddress');
    },

    checkConnection: function () {
        if (localStorage.getItem('walletConnected') === 'true') {
            this.isConnected = true;
            this.address = localStorage.getItem('walletAddress');
            return true;
        }
        return false;
    }
};

// UI Helpers
const UI = {
    updateWalletButton: function (btnId) {
        const btn = document.getElementById(btnId);
        if (!btn) return;

        if (Wallet.isConnected) {
            btn.textContent = `${Wallet.address.substring(0, 6)}...${Wallet.address.substring(38)}`;
            btn.classList.add('btn-outline');
            btn.classList.remove('btn-primary');
        } else {
            btn.textContent = 'Connect Wallet';
            btn.classList.add('btn-primary');
            btn.classList.remove('btn-outline');
        }
    },

    showNotification: function (message, type = 'info') {
        const div = document.createElement('div');
        div.style.position = 'fixed';
        div.style.bottom = '20px';
        div.style.right = '20px';
        div.style.padding = '1rem 2rem';
        div.style.borderRadius = '0.5rem';
        div.style.background = type === 'success' ? '#10b981' : '#3b82f6';
        div.style.color = 'white';
        div.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
        div.style.zIndex = '1000';
        div.style.animation = 'fadeIn 0.3s ease-out';
        div.textContent = message;

        document.body.appendChild(div);

        setTimeout(() => {
            div.style.opacity = '0';
            setTimeout(() => div.remove(), 300);
        }, 3000);
    }
};

// Auth Logic
const Auth = {
    isAuthenticated: function () {
        return localStorage.getItem('authToken') === 'true';
    },

    getUser: function () {
        return JSON.parse(localStorage.getItem('user') || '{}');
    },

    login: function (email, role) {
        // Mock successful login
        const user = { email, role };
        localStorage.setItem('authToken', 'true');
        localStorage.setItem('user', JSON.stringify(user));

        UI.showNotification('Login Successful!', 'success');

        setTimeout(() => {
            if (role === 'admin') {
                window.location.href = 'admin.html';
            } else if (role === 'issuer') {
                window.location.href = 'issuer.html';
            } else {
                window.location.href = 'index.html';
            }
        }, 1000);
    },

    logout: function () {
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        window.location.href = 'login.html';
    },

    checkAuth: function (requiredRole) {
        if (!this.isAuthenticated()) {
            window.location.href = 'login.html';
            return false;
        }

        const user = this.getUser();
        if (requiredRole && user.role !== requiredRole) {
            UI.showNotification('Unauthorized access!', 'error');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
            return false;
        }

        return true;
    }
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    Wallet.checkConnection();
    UI.updateWalletButton('connectWalletBtn');

    const connectBtn = document.getElementById('connectWalletBtn');
    if (connectBtn) {
        connectBtn.addEventListener('click', async () => {
            if (!Wallet.isConnected) {
                connectBtn.textContent = 'Connecting...';
                await Wallet.connect();
                UI.updateWalletButton('connectWalletBtn');
                UI.showNotification('Wallet Connected Successfully!', 'success');
            } else {
                Wallet.disconnect();
                UI.updateWalletButton('connectWalletBtn');
                UI.showNotification('Wallet Disconnected');
            }
        });
    }

    // Add logout button logic if present
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            Auth.logout();
        });
    }
});
