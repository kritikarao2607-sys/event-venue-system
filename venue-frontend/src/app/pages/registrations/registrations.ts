import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Registration, EventItem } from '../../models';
@Component({
  
selector: 'app-registrations',
  
standalone: true,
  
imports: [ReactiveFormsModule],
  
templateUrl: './registrations.html'
})
export class Registrations implements OnInit {
  
private api = inject(ApiService);
  
private fb = inject(FormBuilder);
  
registrations = signal<Registration[]>([]);
  
events = signal<EventItem[]>([]);
  
message = signal('');
  
error = signal('');
  
filterEventId = signal<number | null>(null);
  
search = '';
  
// Capacity info for the event chosen in the filter
  
selectedEvent = computed(() => this.events().find(e => e.eventId === this.filterEventId()));
  
activeCount = computed(() => this.registrations().filter(r => r.registrationStatus === 'CONFIRMED').length);
  
form = this.fb.group({
    
eventId: [null as number | null, Validators.required],
    
attendeeName: ['', [Validators.required, Validators.maxLength(100)]],
    
attendeeEmail: ['', [Validators.required, Validators.email]],
    
phone: ['', Validators.pattern(/^[0-9]{10}$/)]
  
});
  
ngOnInit() {
    
this.api.list<EventItem>('events').subscribe(d => this.events.set(d));
    
this.load();
  
}
  
load() {
    
this.api.list<Registration>('registrations', { eventId: this.filterEventId(), search: this.search }).subscribe({
      
next: data => this.registrations.set(data),
      
error: () => this.error.set('Could not load registrations. Is the backend running?')
    
});
  
}
  
onFilter(value: string) { this.filterEventId.set(value ? Number(value) : null); this.load(); }
  
onSearch(value: string) { this.search = value; this.load(); }
  
save() {
    
if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    
const f = this.form.value;
    
const body: Registration = {
      
event: { eventId: Number(f.eventId) },
      
attendeeName: f.attendeeName!,
      
attendeeEmail: f.attendeeEmail!,
      
phone: f.phone || undefined
    
};
    
this.api.create('registrations', body).subscribe({
      
next: () => { this.flash('Attendee registered'); this.form.reset(); this.load(); },
      
error: err => this.error.set(err.error?.message || 'Registration failed')
    
});
  
}
  
cancel(r: Registration) {
    
if (!confirm(`Cancel registration for ${r.attendeeName}?`)) return;
    
this.api.cancelRegistration(r.registrationId!).subscribe({
      
next: () => { this.flash('Registration cancelled'); this.load(); },
      
error: err => this.error.set(err.error?.message || 'Cancel failed')
    
});
  
}
  
remove(r: Registration) {
    
if (!confirm(`Delete registration for ${r.attendeeName}?`)) return;
    
this.api.remove('registrations', r.registrationId!).subscribe({
      
next: () => { this.flash('Registration deleted'); this.load(); },
      
error: err => this.error.set(err.error?.message || 'Delete failed')
    
});
  
}
  
// Download the current list as a CSV file (opens in Excel)
  
exportCsv() {
    
const rows = [['ID', 'Event', 'Name', 'Email', 'Phone', 'Date', 'Status']];
    
this.registrations().forEach(r => rows.push([
      
String(r.registrationId), r.event.eventName || '', r.attendeeName, r.attendeeEmail,
      
r.phone || '', r.registrationDate || '', r.registrationStatus || ''
    
]));
    
const csv = rows.map(row => row.map(v => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n');
    
const blob = new Blob([csv], { type: 'text/csv' });
    
const a = document.createElement('a');
    
a.href = URL.createObjectURL(blob);
    
a.download = 'registrations.csv';
    
a.click();
    
URL.revokeObjectURL(a.href);
  
}
  
flash(msg: string) { this.message.set(msg); this.error.set(''); setTimeout(() => this.message.set(''), 3000); }
  
invalid(name: string) {
    
const c = this.form.get(name);
    
return c?.invalid && c?.touched;
  
}
}
