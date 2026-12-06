import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { EventItem } from '../../models';
@Component({
  
selector: 'app-events',
  
standalone: true,
  
imports: [ReactiveFormsModule, RouterLink],
  
templateUrl: './events.html'
})
export class Events implements OnInit {
  
private api = inject(ApiService);
  
private fb = inject(FormBuilder);
  
events = signal<EventItem[]>([]);
  
editingId = signal<number | null>(null);
  
message = signal('');
  
error = signal('');
  
search = '';
  
statuses = ['PLANNED', 'OPEN', 'ONGOING', 'COMPLETED', 'CANCELLED'];
  
form = this.fb.group({
    
eventCode: ['', [Validators.required, Validators.maxLength(20)]],
    
eventName: ['', [Validators.required, Validators.maxLength(150)]],
    
eventType: ['', Validators.required],
    
startDate: ['', Validators.required],
    
endDate: ['', Validators.required],
    
description: ['', Validators.maxLength(1000)],
    
eventStatus: ['PLANNED', Validators.required],
    
maxCapacity: [null as number | null, [Validators.required, Validators.min(1)]]
  
});
  
ngOnInit() { this.load(); }
  
load() {
    
this.api.list<EventItem>('events', { search: this.search }).subscribe({
      
next: data => this.events.set(data),
      
error: () => this.error.set('Could not load events. Is the backend running?')
    
});
  
}
  
onSearch(value: string) { this.search = value; this.load(); }
  
save() {
    
if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    
const body = this.form.value as EventItem;
    
const id = this.editingId();
    
const req = id ? this.api.update('events', id, body) : this.api.create('events', body);
    
req.subscribe({
      
next: () => { this.flash(id ? 'Event updated' : 'Event added'); this.reset(); this.load(); },
      
error: err => this.error.set(err.error?.message || 'Save failed')
    
});
  
}
  
edit(e: EventItem) {
    
this.editingId.set(e.eventId!);
    
this.form.patchValue(e);
    
this.error.set('');
  
}
  
remove(e: EventItem) {
    
if (!confirm(`Delete event ${e.eventName}?`)) return;
    
this.api.remove('events', e.eventId!).subscribe({
      
next: () => { this.flash('Event deleted'); this.load(); },
      
error: err => this.error.set(err.error?.message || 'Delete failed')
    
});
  
}
  
reset() { this.form.reset({ eventStatus: 'PLANNED' }); this.editingId.set(null); }
  
flash(msg: string) { this.message.set(msg); this.error.set(''); setTimeout(() => this.message.set(''), 3000); }
  
invalid(name: string) {
    
const c = this.form.get(name);
    
return c?.invalid && c?.touched;
  
}
  
badge(status: string) {
    
const map: Record<string, string> = {
      
PLANNED: 'bg-secondary', OPEN: 'bg-success', ONGOING: 'bg-primary',
      
COMPLETED: 'bg-dark', CANCELLED: 'bg-danger'
    
};
    
return map[status] || 'bg-secondary';
  
}
}
