// Background service worker for MindPop Chrome Extension
class MindPopBackground {
  constructor() {
    this.config = {
      OPENAI: {
        MODEL: 'gpt-5',
        MAX_COMPLETION_TOKENS: 500,
        TEMPERATURE: 1,
        API_URL: 'https://api.openai.com/v1/chat/completions'
      },
      SECURITY: {
        STORAGE_KEY: 'openaiApiKey',
        API_KEY_PREFIX: 'sk-'
      }
    };
    this.setupMessageHandlers();
  }

  setupMessageHandlers() {
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      if (request.action === 'summarize') {
        this.handleSummarizeRequest(request.text, sendResponse);
        return true; // Keep message channel open for async response
      }
    });
  }

  async handleSummarizeRequest(text, sendResponse) {
    try {
      // Get API key from storage
      const result = await chrome.storage.sync.get([this.config.SECURITY.STORAGE_KEY]);
      const apiKey = result[this.config.SECURITY.STORAGE_KEY];

      if (!apiKey) {
        sendResponse({
          success: false,
          error: 'OpenAI API key not configured. Please set it in the extension settings.'
        });
        return;
      }

      if (!apiKey.startsWith('sk-')) {
        sendResponse({
          success: false,
          error: 'Invalid API key format. Please check your OpenAI API key.'
        });
        return;
      }

      // Call OpenAI API
      const summary = await this.callOpenAI(text, apiKey);
      
      sendResponse({
        success: true,
        summary: summary
      });
    } catch (error) {
      console.error('Error in summarize request:', error);
      console.error('Error stack:', error.stack);
      sendResponse({
        success: false,
        error: error.message || 'Failed to generate summary'
      });
    }
  }

  async callOpenAI(text, apiKey) {
    const prompt = `Summarize the following text in a clear, concise format with 3-4 key bullet points. Focus on the most important information and actionable insights. Use bullet points (•) to highlight main points. Keep it brief but meaningful:

${text}`;

    console.log('Sending request to OpenAI with model:', this.config.OPENAI.MODEL);
    console.log('Text length:', text.length);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

    try {
      const response = await fetch(this.config.OPENAI.API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: this.config.OPENAI.MODEL,
          messages: [
            {
              role: 'user',
              content: prompt
            }
          ],
          max_completion_tokens: this.config.OPENAI.MAX_COMPLETION_TOKENS,
          temperature: this.config.OPENAI.TEMPERATURE
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('OpenAI API Error:', errorData);
      
      // If GPT-5 is not available, try with GPT-4o-mini as fallback
      if (errorData.error?.message?.includes('model') && this.config.OPENAI.MODEL === 'gpt-5') {
        console.log('GPT-5 not available, trying GPT-4o-mini as fallback...');
        return this.callOpenAIWithFallback(text, apiKey);
      }
      
      throw new Error(errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    console.log('OpenAI API Response:', data);
    console.log('Response choices:', data.choices);
    console.log('First choice:', data.choices?.[0]);
    console.log('Message content:', data.choices?.[0]?.message?.content);
    
    if (!data.choices || data.choices.length === 0) {
      console.error('No choices in API response:', data);
      throw new Error('No response choices from OpenAI API');
    }
    
    const content = data.choices[0]?.message?.content;
    console.log('Content type:', typeof content);
    console.log('Content length:', content?.length);
    console.log('Content value:', content);
    
    if (!content || content.trim().length === 0) {
      console.error('No content in API response:', data);
      console.log('Trying fallback due to empty content...');
      return this.callOpenAIWithFallback(text, apiKey);
    }
    
    return content;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') {
        throw new Error('Request timeout. Please try again.');
      }
      throw error;
    }
  }

  async callOpenAIWithFallback(text, apiKey) {
    const prompt = `Provide a concise summary of the following text in 3-4 key points. Focus on the main ideas and important information:

${text}`;

    console.log('Trying fallback with GPT-4o-mini...');

    const response = await fetch(this.config.OPENAI.API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 300, // GPT-4o-mini uses max_tokens
        temperature: this.config.OPENAI.TEMPERATURE
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    console.log('Fallback API Response:', data);
    
    if (!data.choices || data.choices.length === 0) {
      throw new Error('No response choices from OpenAI API (fallback)');
    }
    
    const content = data.choices[0]?.message?.content;
    if (!content || content.trim().length === 0) {
      console.log('Fallback also returned empty content, trying simple fallback...');
      return this.callOpenAISimpleFallback(text, apiKey);
    }
    
    return content;
  }

  async callOpenAISimpleFallback(text, apiKey) {
    const prompt = `Summarize this text briefly:

${text}`;

    console.log('Trying simple fallback...');

    const response = await fetch(this.config.OPENAI.API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 200,
        temperature: 0.5
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    console.log('Simple fallback response:', data);
    
    if (!data.choices || data.choices.length === 0) {
      throw new Error('No response from simple fallback');
    }
    
    const content = data.choices[0]?.message?.content;
    if (!content || content.trim().length === 0) {
      throw new Error('Empty response from simple fallback');
    }
    
    return content;
  }
}

// Initialize the background service
new MindPopBackground();
