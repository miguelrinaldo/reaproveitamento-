import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PainelGestor } from './painel-gestor/painel-gestor';

@Component({
  imports: [RouterOutlet, PainelGestor],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('reaproveita-frontend');
}
