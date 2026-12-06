import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../services/api.service';
import { Venue, EventItem, Speaker, Session, Registration } from '../../models';
interface UpcomingRow { event: EventItem; active: number; }
@Component({
  
selector: 'app-dashboard',
  
standalone: true,
  
imports: [RouterLink],
  
templateUrl: './dashboard.html',
  
styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {
  
private api = inject(ApiService);
  
counts = signal({ venues: 0, events: 0, speakers: 0, sessions: 0, active: 0, cancelled: 0 });
  
upcoming = signal<UpcomingRow[]>([]);
  
error = signal('');
  
today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
  
// Bars for the 3D arc in the hero. Each one is rotated a bit further round the circle.
  
bars = Array.from({ length: 34 }, (_, i) => {
    
const t = i / 33;                       // 0 to 1 along the arc
    
const angle = -20 + t * 250;            // spread over 250 degrees
    
const length = 90 + Math.round(Math.sin(i * 1.7) * 35 + Math.cos(i * 0.6) * 25);
    
const hue = t < 0.5 ? 'var(--brand-2)' : 'var(--brand)';
    
return {
      
transform: `rotate(${angle}deg) translateX(${120 + (i % 3) * 14}px)`,
      
width: `${length}px`,
      
height: `${10 + (i % 4) * 3}px`,
      
color: hue,
      
delay: `${(i * 0.08).toFixed(2)}s`,
      
opacity: 0.45 + t * 0.55
    
};
  
});
  
ngOnInit() {
    
// Load everything at once, then work out the totals
    
forkJoin({
      
venues: this.api.list<Venue>('venues'),
      
events: this.api.list<EventItem>('events'),
      
speakers: this.api.list<Speaker>('speakers'),
      
sessions: this.api.list<Session>('sessions'),
      
registrations: this.api.list<Registration>('registrations'),
      
upcoming: this.api.upcomingEvents()
    
}).subscribe({
      
next: d => {
        
const active = d.registrations.filter(r => r.registrationStatus === 'CONFIRMED');
        
this.counts.set({
          
venues: d.venues.length,
          
events: d.events.length,
          
speakers: d.speakers.length,
          
sessions: d.sessions.length,
          
active: active.length,
          
cancelled: d.registrations.length - active.length
        
});
        
this.upcoming.set(d.upcoming.map(e => ({
          
event: e,
          
active: active.filter(r => r.event.eventId === e.eventId).length
        
})));
      
},
      
error: () => this.error.set('Could not load dashboard. Is the backend running?')
    
});
  
}
  
percent(row: UpcomingRow) {
    
return Math.min(100, Math.round((row.active / row.event.maxCapacity) * 100));
  
}
}
