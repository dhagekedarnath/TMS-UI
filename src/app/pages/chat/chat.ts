import { CommonModule } from '@angular/common';
import { AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, NgZone, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Message } from '../../model/message';
import { Openaiservices } from '../../services/openaiservices';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat.html',
  styleUrl: './chat.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Chat implements AfterViewInit {
  @ViewChild('scrollContainer') private scrollEl!: ElementRef<HTMLDivElement>;
  @ViewChild('inputEl') private inputEl!: ElementRef<HTMLTextAreaElement>;

  message: Message[] = [];
  userInput = '';
  isBotTyping = false;

  suggestions = [
    'Troubleshoot an error',
    'Show product usage tips',
    'Help me how to resolve a ticket',
    'Explaon my accout options'
  ];

  constructor(private chatService: Openaiservices,
    private ngZone: NgZone,
    private cdr: ChangeDetectorRef,
    private sanitizer: DomSanitizer
  ) {

    const welcome: Message = {
      sender: 'bot',
      text: `** Hello** How can I assist you today? I can help with:\n` +
        `- Trobleshooting steps\n` +
        `- Product usage help\n` +
        `- Technical support\n` +
        `- Software setup guidance\n` +
        `- Account help Just let me know what you need!`,
      timestamp: new Date(),
      safeHtml: this.toSafeHtml(
        `**Hello!** <br> <br> How can I assist you today? I can help with: <br>` +
        `- Trobleshooting steps<br>` +
        `- Product usage help<br>` +
        `- Technical support<br>` +
        `- Software setup guidance<br>` +
        `- Account help <br><br>Just let me know what you need!`,
      ),
    };
    this.message = [welcome]
  }

  ngAfterViewInit() {
    this.scrollToBottom();
    queueMicrotask(() => {
      this.inputEl.nativeElement.focus();
    })
  }

  tracByIndex = (_: number, __: Message) => _;

  displayText(text: string): string {
    const urlRegex = /(https?:\/\/[^\s]+)|(www\.[^\s]+)|([a-z0-9.-]+\.[a-z]{2,}(\/[^\s]+)?)/gi;
    return text.replace(urlRegex, (m) => m);
  }

  onSuggestionClick(s: string) {
    this.userInput = s;
    this.cdr.markForCheck();
    this.send();
  }
  send() {
    const content = this.userInput?.trim();
    if (!content) return;

    const userMsg: Message = {
      sender: 'user',
      text: content,
      timestamp: new Date(),
      safeHtml: this.toSafeHtml(content.replace(/\n/g, '<br>')),
    };

    this.message = [...this.message, userMsg];
    this.userInput = '';
    this.cdr.detectChanges();
    this.scrollToBottomSmooth();

    this.setTyping(true);

    this.chatService.sendMessage(content).subscribe({
      next: (res: any) => {
        this.ngZone.run(() => {
          const botReply =
            res?.choices?.[0].message?.content?.trim() ||
            "I'm here, but I couldn't find a response. Could you rephrase?";
          let parsed: any = null;
          try {
            parsed = JSON.parse(botReply);
          } catch {
            parsed = null;
          }
          if (parsed && parsed.action === 'runSQL') {
            this.chatService.executeSQL(parsed).subscribe({
              next: (rows) => {
                const html = this.formatTicketResults(rows);

                const botResponse: Message = {
                  sender: 'bot',
                  text: html,
                  timestamp: new Date(),
                  safeHtml: this.toSafeHtml(html),
                };
                this.message = [...this.message, botResponse];
                this.setTyping(false);
                this.cdr.detectChanges();
                this.scrollToBottomSmooth();
              },
              error: () => {
                const html = `<p style="color:red"> Ticket data not found</p>`;
                const botResponse: Message = {
                  sender: 'bot',
                  text: html,
                  timestamp: new Date(),
                  safeHtml: this.toSafeHtml(html),
                };
                this.message = [...this.message, botResponse];
                this.setTyping(false);
                this.cdr.detectChanges();
              },
            });
            return;
          }
          const botMsg: Message = {
            sender: 'bot',
            text: botReply,
            timestamp: new Date(),
            safeHtml: this.toSafeHtml(botReply.replace(/\n/g, '<br>')),
          };

          this.message = [...this.message, botMsg];
          this.setTyping(false);
          this.cdr.detectChanges();
          this.scrollToBottomSmooth();

        });
      },
    });

  }
  private setTyping(v: boolean) {
    this.isBotTyping = v;
    this.cdr.markForCheck();
  }
  private scrollToBottom() {
    const el = this.scrollEl?.nativeElement;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }
  private scrollToBottomSmooth() {
    const el = this.scrollEl?.nativeElement;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }

  onKeyDown(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      this.send();
    }
  }
  onInputResize() {
    const el = this.inputEl?.nativeElement;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 180) + 'px';
  }
  private toSafeHtml(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }

  private formatTicketResults(rows: any[]): string {
    if (!rows || rows.length === 0) {
      return `<h3> Ticket Result </h3>
      <p> No records found. >/p>
      <h4> Need more Info?</h4>`;
    }
    if (rows.length === 1 && Object.keys(rows[0]).length === 1) {
      const key = Object.keys(rows[0])[0];
      const count = rows[0][key];

      return `<h3> Count Result </h3>
    <p> <strong> ${count} </strong> Ticket(s) </p>
    <h4> Needo more info? </h4>`;
    }
    let html = ` <h3> Ticket Result </h3>
    <ul>
   `;
    for (const r of rows) {
      html += `
    <li>
     <strong> ${r.Title ?? '(No Title'}</strong><br>
     Status:${r.Status ?? 'N/A'}<br>
     Priority:${r.Priority ?? 'N/A'}<br>
     Email:${r.Email ?? 'N/A'} <br>
     Due: ${r.DueDate ?? 'N/A'}
     <br>
    `;
    }
    html +=
      `</ul>
   <h4> Need More Info</h4>`;
    return html;


  }
}
