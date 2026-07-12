import { Routes } from '@angular/router';
import { DisplayTvComponent } from './components/display-tv/display-tv.component';
import { TotemTabletComponent } from './components/totem-tablet/totem-tablet.component';
import { PainelAtendenteComponent } from './components/painel-atendente/painel-atendente.component';

export const routes: Routes = [
  { path: '', redirectTo: '/totem', pathMatch: 'full' },
  { path: 'display', component: DisplayTvComponent, title: 'Clínica Humana - Display' },
  { path: 'totem', component: TotemTabletComponent, title: 'Clínica Humana - Totem' },
  { path: 'atendente', component: PainelAtendenteComponent, title: 'Clínica Humana - Atendente' },
  { path: '**', redirectTo: '/totem' }
];
