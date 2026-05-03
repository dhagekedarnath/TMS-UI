import { SafeHtml } from "@angular/platform-browser";

export interface Message {
    sender: 'user'| 'bot';
    text: string 
    timestamp: Date;
    safeHtml?: SafeHtml; // Optional property to hold sanitized HTML content
}