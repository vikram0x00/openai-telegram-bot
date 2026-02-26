import { Telegraf, session } from "telegraf";
import { config } from "dotenv";
import { OpenRouter } from '@openrouter/sdk';
import { message } from "telegraf/filters";
import telegramifyMarkdown from "telegramify-markdown";
import type { MyContext } from "./context.ts";
import connectToDatabase from "./db.ts";
import Users from "./models/Users.ts";
import Conversations from "./models/Conversations.ts";
import errorHandler from "./middlewares/errorHandler.ts";

config();
connectToDatabase();

const BOT_TOKEN = process.env.BOT_TOKEN;
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

const client = new OpenRouter({
	apiKey: OPENROUTER_API_KEY
});

// @ts-expect-error
const bot = new Telegraf<MyContext>(BOT_TOKEN);

bot.use(session({
	defaultSession: ()=>({ chatId: crypto.randomUUID() })
}));

bot.start(async (ctx)=>{
	const user = await Users.findOne({ userId: ctx.from.id });
	if(!user){
		// @ts-expect-error
		await Users.create({ name: ctx.from.first_name, userId: ctx.from.id, username: ctx.from.username });
	}
	await ctx.reply("[+] Welcome to ChatGPT.\n\nClick the New Chat Button to continue", {
		reply_markup: {
			keyboard: [
				[{ text: "New Chat" }]
			],
			is_persistent: true,
			resize_keyboard: true
		}
	});
});

bot.on("inline_query", async (ctx)=>{
	const query = ctx.inlineQuery;
	const queryText = query.query;
	const response = await client.chat.send({
		chatGenerationParams: {
			messages:  [
			{
				model: 'openai/gpt-5.2',
				role: "user",
				content: queryText	
			}
		],
		}
	});
	await ctx.telegram.answerInlineQuery(query.id, [{
		type: "article",
		description: response.choices[0].message.content.slice(0, 10) + "...",
		title: "ChatGPT Response",
		id: "1",
		input_message_content: {
			message_text: telegramifyMarkdown(response.choices[0].message.content),
			parse_mode: "MarkdownV2"
		}
	}]);
});

bot.on(message("text"), async (ctx)=>{
	const message = ctx.message.text;
	const msg = ctx.message;
	let chatId = ctx.session.chatId;
	if(message === "New Chat"){
		await ctx.deleteMessage(msg.message_id);
		chatId = crypto.randomUUID();
		ctx.session.chatId = chatId;
		await ctx.reply("[+] New Chat Context Created! Start Chatting!");
		return;
	}
	const userId = ctx.from.id;
	const del = await ctx.reply("Please Wait...");
	await Conversations.create({ chatId, userId, content: JSON.stringify(message), role: "user" });
	const wholeConvo = await Conversations.find({ userId, chatId }).sort("sendingTime").select("content");
	console.log(wholeConvo);
	const messages = wholeConvo.map(e => {
		return { role: "user", type: "text", content: e.content }
	});
	const response = await client.chat.send({
		chatGenerationParams: {
			model: 'openai/gpt-5.2',
			messages: messages,
			stream: false
		}
	});
	console.log("Response: ", response);
	await ctx.deleteMessage(del.message_id);
	// @ts-expect-error
	await ctx.reply(telegramifyMarkdown(response.choices[0].message.content), {
		parse_mode: "MarkdownV2"
	});
	await Conversations.create({ chatId, userId, content: JSON.stringify(message), role: "assistant" });
});

bot.launch();
console.log("Bot is running");

bot.catch(errorHandler);

process.once("SIGINT", () => bot.stop());
process.once("SIGTERM", () => bot.stop());