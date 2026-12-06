import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { ApiService } from '../../services/api.service';
import { EventItem, Session, Registration } from '../../models';
@Component({
  
selector: 'app-event-detail',
  
standalone: true,
  
imports: [RouterLink, DatePipe],
  
templateUrl: './event-detail.html'
})
export class EventDetail implements OnInit {
  
private api = inject(ApiService);
  
private route = inject(ActivatedRoute);
  
event = signal<EventItem | null>(null);
  
sessions = signal<Session[]>([]);
  
registrations = signal<Registration[]>([]);
  
error = signal('');
  
ngOnInit() {
    
// Read the id from the URL, e.g. /events/1
    
const id = Number(this.route.snapshot.paramMap.get('id'));
    
this.api.get<EventItem>('events', id).subscribe({
      
next: e => this.event.set(e),
      
error: err => this.error.set(err.error?.message || 'Event not found')
    
});
    
this.api.list<Session>('sessions', { eventId: id }).subscribe(d => this.sessions.set(d));
    
this.api.list<Registration>('registrations', { eventId: id }).subscribe(d => this.registrations.set(d));
  
}
  
activeCount() {
    
return this.registrations().filter(r => r.registrationStatus === 'CONFIRMED').length;
  
}
}
