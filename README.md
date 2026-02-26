# Telegram ChatGPT Bot

A Telegram bot built with Node.js, Telegraf, MongoDB, and OpenRouter.

## Prerequisites

[Node.js](https://nodejs.org/en) 20.x

## Features

- Persistent conversation context per user
- Multiple chat sessions using New Chat
- MongoDB-based conversation storage
- Inline query support
- MarkdownV2 formatting using telegramify-markdown
- Responses powered by openai/gpt-x via OpenRouter

## Set Up Your Own Bot

### 1. Clone this project

```
git clone https://github.com/vikram0x00/openai-telegram-bot
mkdir openai-telegram-bot
```

### 2. Set up .env
```
BOT_TOKEN=your_telegram_bot_token
OPENROUTER_API_KEY=your_openrouter_api_key
MONGO_URI=your_mongodb_connection_string
```

### 3. Install the necessary packages
```
npm install
```

### 4. Run your Bot
```
npx tsx ./src/index.ts
```

## Dependencies
- [telegraf](http://npmjs.com/package/telegraf) - Telegram Bot Framework for JavaScript/TypeScript
- [telegramify-markdown](https://www.npmjs.com/package/telegramify-markdown) - Parse Markdown into Telegram Compatible MarkdownV2
- [@openrouter/sdk](https://www.npmjs.com/package/sarvamai) - OpenRouter Client for JavaScript/TypeScript
- ^ You can use [openai](https://www.npmjs.com/package/openai) for this one
- [mongoose](https://www.npmjs.com/package/telegramify-markdown) - A package to interact with MongoDB Databases