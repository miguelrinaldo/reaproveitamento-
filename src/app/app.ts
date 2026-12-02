import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PainelGestor } from './painel-gestor/painel-gestor';
import { PainelFuncionario } from './painel-funcionario/painel-funcionario';

@Component({
  imports: [RouterOutlet, PainelGestor, PainelFuncionario],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('reaproveita-frontend');
}
