// MindPop Chrome Extension Configuration
// This file contains default settings and security configurations

const CONFIG = {
  // OpenAI API Configuration
  OPENAI: {
    MODEL: 'gpt-5',
    MAX_COMPLETION_TOKENS: 300,
    TEMPERATURE: 1,
    API_URL: 'https://api.openai.com/v1/chat/completions'
  },
  
  // Extension Configuration
  EXTENSION: {
    NAME: 'MindPop – Summaries that pop where you read',
    VERSION: '1.0.0',
    DESCRIPTION: 'AI-powered webpage summarization using OpenAI'
  },
  
  // Text Processing Configuration
  TEXT: {
    MAX_LENGTH: 8000,
    MIN_LENGTH: 50,
    CLEANUP_REGEX: /\s+/g
  },
  
  // UI Configuration
  UI: {
    POPUP_MAX_WIDTH: 600,
    POPUP_MAX_HEIGHT: '80vh',
    ANIMATION_DURATION: 300
  },
  
  // Security Configuration
  SECURITY: {
    ALLOWED_ORIGINS: ['https://api.openai.com'],
    STORAGE_KEY: 'openaiApiKey',
    API_KEY_PREFIX: 'sk-'
  }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CONFIG;
} else if (typeof window !== 'undefined') {
  window.MINDPOP_CONFIG = CONFIG;
}
