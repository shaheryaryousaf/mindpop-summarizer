# MindPop – Summaries that pop where you read

A Chrome extension that provides AI-powered webpage summarization using OpenAI's GPT models. Click the floating icon on any webpage to get an instant AI summary of the content.

## ✨ Features

- **One-Click Summarization**: Click the floating sparkles icon to get concise, bullet-pointed summaries
- **Smart Text Extraction**: Automatically extracts main content from articles, blog posts, and other web pages
- **Modern UI**: Clean, responsive popup with loading states and error handling
- **Secure API Key Storage**: Your OpenAI API key is stored securely in Chrome's sync storage
- **Dark Mode Support**: Automatically adapts to your system theme
- **Copy to Clipboard**: Easy one-click copying of generated summaries

## 🚀 Quick Start

### 1. Install the Extension

1. Download or clone this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right corner
4. Click "Load unpacked" and select the `mindpop` folder
5. The MindPop extension should now appear in your extensions list

### 2. Configure Your API Key

1. Click the MindPop extension icon in your Chrome toolbar
2. Enter your OpenAI API key (starts with `sk-`)
3. Click "Save API Key" to store it securely
4. Optionally, click "Test Connection" to verify your API key works

### 3. Start Summarizing

1. Visit any webpage you want to summarize
2. Look for the floating sparkles icon in the bottom-right corner
3. Click the icon to generate an AI summary
4. Copy the summary or close the popup when done

## 🔧 Setup Instructions

### Prerequisites

- Google Chrome browser
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))

### Installation Steps

1. **Clone the Repository**
   ```bash
   git clone <repository-url>
   cd mindpop
   ```

2. **Load in Chrome**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `mindpop` folder

3. **Configure API Key**
   - Click the MindPop icon in your toolbar
   - Enter your OpenAI API key
   - Save and test the connection

## 📁 Project Structure

```
mindpop/
├── manifest.json          # Chrome extension manifest (Manifest v3)
├── background.js          # Service worker for API calls
├── contentScript.js       # Content script for text extraction and UI
├── popup.html            # Settings page HTML
├── popup.js              # Settings page JavaScript
├── styles.css            # Extension styles
├── config.js             # Configuration constants
├── icons/                # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md             # This file
```

## 🔒 Security & Privacy

- **API Key Storage**: Your OpenAI API key is stored securely in Chrome's sync storage
- **No Data Collection**: The extension doesn't collect or store any personal data
- **Local Processing**: Text extraction happens locally in your browser
- **Secure API Calls**: All API calls are made directly to OpenAI's secure endpoints

## 🛠️ Configuration

### API Key Setup

1. Get your API key from [OpenAI Platform](https://platform.openai.com/api-keys)
2. Open the extension popup
3. Enter your API key (format: `sk-...`)
4. Click "Save API Key"

### Model Configuration

The extension uses `gpt-5` by default. You can modify the model in `background.js`:

```javascript
this.config = {
  OPENAI: {
    MODEL: 'gpt-5', // Change this to your preferred model
    MAX_COMPLETION_TOKENS: 500,
    TEMPERATURE: 0.7
  }
};
```

## 🎨 Customization

### Styling

The extension uses custom CSS for styling. You can modify `styles.css` to change:
- Colors and gradients
- Popup dimensions
- Animation effects
- Dark mode appearance

### Text Extraction

The content script uses multiple methods to extract readable text:
1. Common article selectors (`article`, `[role="main"]`, etc.)
2. Largest paragraph detection
3. Body text fallback

You can modify the extraction logic in `contentScript.js`.

## 🐛 Troubleshooting

### Common Issues

**"No readable content found"**
- The page might not have enough text content
- Try refreshing the page and clicking the icon again

**"API key not configured"**
- Make sure you've entered your OpenAI API key in the settings
- Verify the key starts with `sk-`

**"Connection failed"**
- Check your internet connection
- Verify your API key is valid and has credits
- Try testing the connection in the settings

**Extension not working**
- Reload the extension in `chrome://extensions/`
- Check the browser console for error messages
- Ensure the extension has the necessary permissions

### Debug Mode

To enable debug logging, open Chrome DevTools and check the Console tab for error messages.

## 📝 API Usage

The extension makes requests to OpenAI's Chat Completions API:

```javascript
{
  model: 'gpt-5',
  messages: [
    {
      role: 'user',
      content: 'Summarize the following text in a clear, concise format with 3-4 key bullet points. Focus on the most important information and actionable insights. Use bullet points (•) to highlight main points. Keep it brief but meaningful:\n\n[TEXT_HERE]'
    }
  ],
  max_completion_tokens: 300,
  temperature: 0.7
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- OpenAI for providing the GPT API
- Chrome Extensions team for the Manifest v3 specification
- Mozilla for Readability.js inspiration

## 📞 Support

If you encounter any issues or have questions:

1. Check the troubleshooting section above
2. Open an issue on GitHub
3. Check the Chrome extension documentation

---

**MindPop** - Making web content digestible, one summary at a time! ✨
