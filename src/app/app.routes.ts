import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Samanta Dallesso',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
  },
  {
    path: 'proyectos/:slug',
    title: 'Proyecto · Samanta Dallesso',
    loadComponent: () => import('./pages/proyecto/proyecto').then((m) => m.Proyecto),
  },
  {
    path: 'sobre-mi',
    title: 'Sobre mí · Samanta Dallesso',
    loadComponent: () => import('./pages/sobre-mi/sobre-mi').then((m) => m.SobreMi),
  },
  { path: '**', redirectTo: '' },
];
