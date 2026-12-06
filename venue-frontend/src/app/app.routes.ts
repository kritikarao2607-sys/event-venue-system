import { Routes } from '@angular/router';
import { Dashboard } from './pages/dashboard/dashboard';
import { Venues } from './pages/venues/venues';
import { Events } from './pages/events/events';
import { EventDetail } from './pages/event-detail/event-detail';
import { Speakers } from './pages/speakers/speakers';
import { Sessions } from './pages/sessions/sessions';
import { Registrations } from './pages/registrations/registrations';
export const routes: Routes = [
  
{ path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  
{ path: 'dashboard', component: Dashboard },
  
{ path: 'venues', component: Venues },
  
{ path: 'events', component: Events },
  
{ path: 'events/:id', component: EventDetail },
  
{ path: 'speakers', component: Speakers },
  
{ path: 'sessions', component: Sessions },
  
{ path: 'registrations', component: Registrations },
  
{ path: '**', redirectTo: 'dashboard' }
];
