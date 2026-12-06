import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { ApiService } from '../../services/api.service';
import { Session, EventItem, Venue, Speaker } from '../../models';
@Component({
  
selector: 'app-sessions',
  
standalone: true,
  
imports: [ReactiveFormsModule, DatePipe],
  
templateUrl: './sessions.html'
})
export class Sessions implements OnInit {
  
private api = inject(ApiService);
  
private fb = inject(FormBuilder);
  
sessions = signal<Session[]>([]);
  
events = signal<EventItem[]>([]);
  
venues = signal<Venue[]>([]);
  
speakers = signal<Speaker[]>([]);
  
editingId = signal<number | null>(null);
  
message = signal('');
  
error = signal('');
  
filterEventId: number | null = null;
  
form = this.fb.group({
    
eventId: [null as number | null, Validators.required],
    
venueId: [null as number | null, Validators.required],
    
speakerId: [null as number | null, Validators.required],
    
sessionTitle: ['', [Validators.required, Validators.maxLength(150)]],
    
startDateTime: ['', Validators.required],
    
endDateTime: ['', Validators.required],
    
sessionCapacity: [null as number | null, [Validators.required, Validators.min(1)]]
  
});
  
ngOnInit() {
    
this.api.list<EventItem>('events').subscribe(d => this.events.set(d));
    
this.api.list<Venue>('venues').subscribe(d => this.venues.set(d));
    
this.api.list<Speaker>('speakers').subscribe(d => this.speakers.set(d));
    
this.load();
  
}
  
load() {
    
this.api.list<Session>('sessions', { eventId: this.filterEventId }).subscribe({
      
next: data => this.sessions.set(data),
      
error: () => this.error.set('Could not load sessions. Is the backend running?')
    
});
  
}
  
onFilter(value: string) { this.filterEventId = value ? Number(value) : null; this.load(); }
  
save() {
    
if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    
const f = this.form.value;
    
const body: Session = {
      
event: { eventId: Number(f.eventId) },
      
venue: { venueId: Number(f.venueId) },
      
speaker: { speakerId: Number(f.speakerId) },
      
sessionTitle: f.sessionTitle!,
      
startDateTime: f.startDateTime!,
      
endDateTime: f.endDateTime!,
      
sessionCapacity: f.sessionCapacity!
    
};
    
const id = this.editingId();
    
const req = id ? this.api.update('sessions', id, body) : this.api.create('sessions', body);
    
req.subscribe({
      
next: () => { this.flash(id ? 'Session updated' : 'Session scheduled'); this.reset(); this.load(); },
      
error: err => this.error.set(err.error?.message || 'Save failed')
    
});
  
}
  
edit(s: Session) {
    
this.editingId.set(s.sessionId!);
    
this.form.patchValue({
      
eventId: s.event.eventId,
      
venueId: s.venue.venueId,
      
speakerId: s.speaker.speakerId,
      
sessionTitle: s.sessionTitle,
      
startDateTime: s.startDateTime.slice(0, 16),
      
endDateTime: s.endDateTime.slice(0, 16),
      
sessionCapacity: s.sessionCapacity
    
});
    
this.error.set('');
  
}
  
remove(s: Session) {
    
if (!confirm(`Delete session ${s.sessionTitle}?`)) return;
    
this.api.remove('sessions', s.sessionId!).subscribe({
      
next: () => { this.flash('Session deleted'); this.load(); },
      
error: err => this.error.set(err.error?.message || 'Delete failed')
    
});
  
}
  
reset() { this.form.reset(); this.editingId.set(null); }
  
flash(msg: string) { this.message.set(msg); this.error.set(''); setTimeout(() => this.message.set(''), 3000); }
  
invalid(name: string) {
    
const c = this.form.get(name);
    
return c?.invalid && c?.touched;
  
}
}
