// Popup script for MindPop Chrome Extension Settings
class MindPopSettings {
  constructor() {
    this.apiKeyInput = document.getElementById('apiKey');
    this.saveBtn = document.getElementById('saveBtn');
    this.testBtn = document.getElementById('testBtn');
    this.clearBtn = document.getElementById('clearBtn');
    this.statusDiv = document.getElementById('status');
    
    this.init();
  }

  async init() {
    // Load saved API key
    await this.loadSettings();
    
    // Setup event listeners
    this.setupEventListeners();
  }

  async loadSettings() {
    try {
      const result = await chrome.storage.sync.get(['openaiApiKey']);
      if (result.openaiApiKey) {
        this.apiKeyInput.value = result.openaiApiKey;
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  }

  setupEventListeners() {
    this.saveBtn.addEventListener('click', () => this.saveSettings());
    this.testBtn.addEventListener('click', () => this.testConnection());
    this.clearBtn.addEventListener('click', () => this.clearSettings());
    
    // Save on Enter key
    this.apiKeyInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.saveSettings();
      }
    });
  }

  async saveSettings() {
    const apiKey = this.apiKeyInput.value.trim();
    
    if (!apiKey) {
      this.showStatus('Please enter an API key', 'error');
      return;
    }

    if (!apiKey.startsWith('sk-')) {
      this.showStatus('Invalid API key format. Should start with "sk-"', 'error');
      return;
    }

    try {
      await chrome.storage.sync.set({ openaiApiKey: apiKey });
      this.showStatus('API key saved successfully!', 'success');
      
      // Clear the input for security
      this.apiKeyInput.value = '';
    } catch (error) {
      console.error('Error saving settings:', error);
      this.showStatus('Failed to save API key', 'error');
    }
  }

  async testConnection() {
    const apiKey = this.apiKeyInput.value.trim();
    
    if (!apiKey) {
      this.showStatus('Please enter an API key first', 'error');
      return;
    }

    this.testBtn.textContent = 'Testing...';
    this.testBtn.disabled = true;

    try {
      // Test the API key with a simple request
      const response = await fetch('https://api.openai.com/v1/models', {
        headers: {
          'Authorization': `Bearer ${apiKey}`
        }
      });

      if (response.ok) {
        this.showStatus('Connection successful! API key is valid.', 'success');
      } else {
        const errorData = await response.json().catch(() => ({}));
        this.showStatus(`Connection failed: ${errorData.error?.message || 'Invalid API key'}`, 'error');
      }
    } catch (error) {
      console.error('Error testing connection:', error);
      this.showStatus('Connection failed: Network error', 'error');
    } finally {
      this.testBtn.textContent = 'Test Connection';
      this.testBtn.disabled = false;
    }
  }

  async clearSettings() {
    if (confirm('Are you sure you want to clear all settings?')) {
      try {
        await chrome.storage.sync.clear();
        this.apiKeyInput.value = '';
        this.showStatus('Settings cleared successfully', 'success');
      } catch (error) {
        console.error('Error clearing settings:', error);
        this.showStatus('Failed to clear settings', 'error');
      }
    }
  }

  showStatus(message, type) {
    this.statusDiv.textContent = message;
    this.statusDiv.className = `status ${type}`;
    
    // Auto-hide success messages after 3 seconds
    if (type === 'success') {
      setTimeout(() => {
        this.statusDiv.className = 'status hidden';
      }, 3000);
    }
  }
}

// Initialize the settings page when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new MindPopSettings();
});
