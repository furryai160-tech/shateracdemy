// Full type declaration for node-telegram-bot-api
// Re-exports from the actual @types package in node_modules

export = TelegramBot;
export as namespace TelegramBot;

declare class TelegramBot {
  constructor(token: string, options?: TelegramBot.ConstructorOptions);
  onText(regexp: RegExp, callback: (msg: TelegramBot.Message, match: RegExpExecArray | null) => void): void;
  on(event: string, callback: (msg: TelegramBot.Message) => void): void;
  sendMessage(chatId: number | string, text: string, options?: TelegramBot.SendMessageOptions): Promise<TelegramBot.Message>;
  sendPhoto(chatId: number | string, photo: any, options?: any): Promise<TelegramBot.Message>;
}

declare namespace TelegramBot {
  interface ConstructorOptions {
    polling?: boolean | PollingOptions;
    webHook?: boolean | WebHookOptions;
    onlyFirstMatch?: boolean;
    request?: any;
    baseApiUrl?: string;
    filepath?: boolean;
  }
  interface PollingOptions {
    interval?: number;
    autoStart?: boolean;
    params?: GetUpdatesOptions;
  }
  interface WebHookOptions {
    host?: string;
    port?: number;
    key?: string;
    cert?: string;
    pfx?: string;
    autoOpen?: boolean;
    https?: any;
    healthEndpoint?: string;
  }
  interface GetUpdatesOptions {
    offset?: number;
    limit?: number;
    timeout?: number;
    allowed_updates?: string[];
  }
  interface Message {
    message_id: number;
    from?: User;
    chat: Chat;
    date: number;
    text?: string;
    contact?: Contact;
    photo?: PhotoSize[];
    document?: Document;
    [key: string]: any;
  }
  interface User {
    id: number;
    is_bot: boolean;
    first_name: string;
    last_name?: string;
    username?: string;
  }
  interface Chat {
    id: number;
    type: string;
    title?: string;
    username?: string;
    first_name?: string;
    last_name?: string;
  }
  interface Contact {
    phone_number: string;
    first_name: string;
    last_name?: string;
    user_id?: number;
  }
  interface PhotoSize {
    file_id: string;
    file_unique_id: string;
    width: number;
    height: number;
    file_size?: number;
  }
  interface Document {
    file_id: string;
    file_unique_id: string;
    file_name?: string;
    mime_type?: string;
    file_size?: number;
  }
  interface SendMessageOptions {
    parse_mode?: 'Markdown' | 'MarkdownV2' | 'HTML';
    reply_markup?: any;
    disable_web_page_preview?: boolean;
    disable_notification?: boolean;
    reply_to_message_id?: number;
  }
}
