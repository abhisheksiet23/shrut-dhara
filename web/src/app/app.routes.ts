import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { SessionService } from './core/session.service';
import { StudyService } from './core/study.service';
import { UiService } from './core/ui.service';

const studyGuard: CanActivateFn = () => {
  if (inject(SessionService).owned() && inject(StudyService).ready()) return true;
  inject(UiService).notify('To read, choose “Use this window” first.');
  return inject(Router).createUrlTree(['/']);
};

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home').then((module) => module.Home) },
  { path: 'study', loadComponent: () => import('./pages/study').then((module) => module.Study) },
  {
    path: 'read',
    canActivate: [studyGuard],
    loadComponent: () => import('./pages/sutra-reader').then((module) => module.SutraReader),
  },
  {
    path: 'read/:id',
    canActivate: [studyGuard],
    loadComponent: () => import('./pages/sutra-reader').then((module) => module.SutraReader),
  },
  {
    path: 'bookmarks',
    canActivate: [studyGuard],
    loadComponent: () => import('./pages/bookmarks').then((module) => module.Bookmarks),
  },
  {
    path: 'settings',
    loadComponent: () => import('./pages/settings').then((module) => module.Settings),
  },
  {
    path: 'acharanga',
    loadComponent: () => import('./pages/acharanga').then((module) => module.Acharanga),
  },
  // Listening is paused until the Hindi meanings are recorded again; older links open the reader.
  { path: 'library', redirectTo: '', pathMatch: 'full' },
  { path: 'listen', redirectTo: '', pathMatch: 'prefix' },
  { path: 'preview', redirectTo: '', pathMatch: 'prefix' },
  { path: '**', redirectTo: '' },
];
