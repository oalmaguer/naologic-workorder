import { Component, signal } from '@angular/core';
import { HeaderComponent } from './components/header/header';
import { WorkordersComponent } from './components/workorders/workorders';

@Component({
  selector: 'app-root',
  imports: [
    HeaderComponent,
    WorkordersComponent,
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  standalone: true,
})
export class App {
  protected readonly title = signal('naologic');
  ngOnInit() {
    document.title = this.title();
    console.log(`Application Title: ${this.title()}`);
  }
}
