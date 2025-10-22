// Content script for MindPop Chrome Extension
class MindPopContentScript {
  constructor() {
    this.floatingIcon = null;
    this.summaryPopup = null;
    this.isProcessing = false;
    this.init();
  }

  init() {
    // Wait for page to load before injecting floating icon
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.injectFloatingIcon());
    } else {
      this.injectFloatingIcon();
    }
  }

  injectFloatingIcon() {
    // Remove existing icon if present
    if (this.floatingIcon) {
      this.floatingIcon.remove();
    }

    // Create floating icon
    this.floatingIcon = document.createElement('div');
    this.floatingIcon.id = 'mindpop-floating-icon';
    this.floatingIcon.innerHTML = `
      <div class="mindpop-icon-container">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2L13.09 8.26L20 9L13.09 9.74L12 16L10.91 9.74L4 9L10.91 8.26L12 2Z" fill="currentColor"/>
          <path d="M19 15L19.5 17.5L22 18L19.5 18.5L19 21L18.5 18.5L16 18L18.5 17.5L19 15Z" fill="currentColor"/>
          <path d="M5 15L5.5 17.5L8 18L5.5 18.5L5 21L4.5 18.5L2 18L4.5 17.5L5 15Z" fill="currentColor"/>
        </svg>
      </div>
    `;

    // Add click handler
    this.floatingIcon.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.handleIconClick();
    });

    // Append to body
    document.body.appendChild(this.floatingIcon);
  }

  async handleIconClick() {
    if (this.isProcessing) return;

    try {
      this.isProcessing = true;
      this.showLoadingPopup();

      // Extract text from page
      const text = this.extractPageText();
      console.log('Extracted text length:', text.length);
      console.log('Extracted text preview:', text.substring(0, 200) + '...');
      
      if (!text || text.trim().length < 50) {
        this.showErrorPopup('No readable content found on this page.');
        return;
      }

      // Send to background script for summarization
      const response = await this.sendMessageToBackground({
        action: 'summarize',
        text: text
      });

      if (response.success) {
        this.showSummaryPopup(response.summary);
      } else {
        console.error('Summary generation failed:', response.error);
        this.showErrorPopup(response.error || 'Failed to generate summary');
      }
    } catch (error) {
      console.error('Error in handleIconClick:', error);
      this.showErrorPopup('An error occurred while generating the summary.');
    } finally {
      this.isProcessing = false;
    }
  }

  extractPageText() {
    // Try to extract main content using various methods
    let text = '';

    // Method 1: Look for common article selectors
    const articleSelectors = [
      'article',
      '[role="main"]',
      '.post-content',
      '.entry-content',
      '.article-content',
      '.content',
      'main',
      '.main-content'
    ];

    for (const selector of articleSelectors) {
      const element = document.querySelector(selector);
      if (element) {
        text = this.cleanText(element.textContent);
        if (text.length > 200) break;
      }
    }

    // Method 2: If no article found, try to get the largest text block
    if (text.length < 200) {
      const paragraphs = document.querySelectorAll('p');
      let maxLength = 0;
      let bestText = '';

      paragraphs.forEach(p => {
        const cleaned = this.cleanText(p.textContent);
        if (cleaned.length > maxLength) {
          maxLength = cleaned.length;
          bestText = cleaned;
        }
      });

      if (bestText.length > text.length) {
        text = bestText;
      }
    }

    // Method 3: Fallback to body text
    if (text.length < 200) {
      text = this.cleanText(document.body.textContent);
    }

    return text;
  }

  cleanText(text) {
    return text
      .replace(/\s+/g, ' ') // Replace multiple spaces with single space
      .replace(/\n+/g, ' ') // Replace newlines with spaces
      .trim()
      .substring(0, 8000); // Limit to 8000 characters for API
  }

  sendMessageToBackground(message) {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage(message, (response) => {
        resolve(response);
      });
    });
  }

  showLoadingPopup() {
    this.hidePopup();
    
    this.summaryPopup = document.createElement('div');
    this.summaryPopup.id = 'mindpop-summary-popup';
    this.summaryPopup.innerHTML = `
      <div class="mindpop-popup-content">
        <div class="mindpop-popup-header">
          <h3>AI Summary</h3>
          <button class="mindpop-close-btn">&times;</button>
        </div>
        <div class="mindpop-popup-body">
          <div class="mindpop-loading">
            <div class="mindpop-spinner"></div>
            <p>Generating summary...</p>
          </div>
        </div>
      </div>
    `;

    this.setupPopupEventListeners();
    document.body.appendChild(this.summaryPopup);
  }

  showSummaryPopup(summary) {
    this.hidePopup();
    
    this.summaryPopup = document.createElement('div');
    this.summaryPopup.id = 'mindpop-summary-popup';
    this.summaryPopup.innerHTML = `
      <div class="mindpop-popup-content">
        <div class="mindpop-popup-header">
          <h3>AI Summary</h3>
          <button class="mindpop-close-btn">&times;</button>
        </div>
        <div class="mindpop-popup-body">
          <div class="mindpop-summary-text">${summary}</div>
          <div class="mindpop-popup-actions">
            <button class="mindpop-copy-btn">Copy</button>
            <button class="mindpop-close-btn-secondary">Close</button>
          </div>
        </div>
      </div>
    `;

    this.setupPopupEventListeners();
    document.body.appendChild(this.summaryPopup);
  }

  showErrorPopup(error) {
    this.hidePopup();
    
    this.summaryPopup = document.createElement('div');
    this.summaryPopup.id = 'mindpop-summary-popup';
    this.summaryPopup.innerHTML = `
      <div class="mindpop-popup-content">
        <div class="mindpop-popup-header">
          <h3>Error</h3>
          <button class="mindpop-close-btn">&times;</button>
        </div>
        <div class="mindpop-popup-body">
          <div class="mindpop-error-text">${error}</div>
          <div class="mindpop-popup-actions">
            <button class="mindpop-close-btn-secondary">Close</button>
          </div>
        </div>
      </div>
    `;

    this.setupPopupEventListeners();
    document.body.appendChild(this.summaryPopup);
  }

  setupPopupEventListeners() {
    if (!this.summaryPopup) return;

    // Close button handlers
    const closeButtons = this.summaryPopup.querySelectorAll('.mindpop-close-btn, .mindpop-close-btn-secondary');
    closeButtons.forEach(btn => {
      btn.addEventListener('click', () => this.hidePopup());
    });

    // Copy button handler
    const copyBtn = this.summaryPopup.querySelector('.mindpop-copy-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const summaryText = this.summaryPopup.querySelector('.mindpop-summary-text').textContent;
        navigator.clipboard.writeText(summaryText).then(() => {
          copyBtn.textContent = 'Copied!';
          setTimeout(() => {
            copyBtn.textContent = 'Copy';
          }, 2000);
        });
      });
    }

    // Click outside to close
    this.summaryPopup.addEventListener('click', (e) => {
      if (e.target === this.summaryPopup) {
        this.hidePopup();
      }
    });

    // Escape key to close
    const escapeHandler = (e) => {
      if (e.key === 'Escape') {
        this.hidePopup();
        document.removeEventListener('keydown', escapeHandler);
      }
    };
    document.addEventListener('keydown', escapeHandler);
  }

  hidePopup() {
    if (this.summaryPopup) {
      this.summaryPopup.remove();
      this.summaryPopup = null;
    }
  }
}

// Initialize the content script
new MindPopContentScript();
