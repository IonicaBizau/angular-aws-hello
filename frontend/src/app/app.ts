import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

interface HelloResponse {
  message: string;
  timestamp: string;
}

@Component({
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit, OnDestroy {
  private http = inject(HttpClient);
  private intervalId?: ReturnType<typeof setInterval>;

  message = signal('Click the button to call Lambda.');
  lastLoadedAt = signal('');
  time = signal('');

  ngOnInit() {
    this.updateTime();
    this.intervalId = setInterval(() => this.updateTime(), 1000);
  }

  ngOnDestroy() {
    clearInterval(this.intervalId);
  }

  updateTime() {
    this.time.set(new Date().toString());
  }

  loadMessage() {
    this.http.get<HelloResponse>('/api/hello').subscribe({
      next: (response) => {
        this.message.set(response.message);
        this.lastLoadedAt.set(response.timestamp);
      },
      error: () => this.message.set('Lambda request failed!'),
    });
  }
}
