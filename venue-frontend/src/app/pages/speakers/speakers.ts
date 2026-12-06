import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Speaker } from '../../models';
@Component({
  
selector: 'app-speakers',
  
standalone: true,
  
imports: [ReactiveFormsModule],
  
templateUrl: './speakers.html'
})
export class Speakers implements OnInit {
  
private api = inject(ApiService);
  
private fb = inject(FormBuilder);
  
speakers = signal<Speaker[]>([]);
  
editingId = signal<number | null>(null);
  
message = signal('');
  
error = signal('');
  
search = '';
  
form = this.fb.group({
    
speakerName: ['', [Validators.required, Validators.maxLength(100)]],
    
organisation: [''],
    
email: ['', [Validators.required, Validators.email]],
    
phone: ['', Validators.pattern(/^[0-9]{10}$/)],
    
expertise: ['']
  
});
  
ngOnInit() { this.load(); }
  
load() {
    
this.api.list<Speaker>('speakers', { search: this.search }).subscribe({
      
next: data => this.speakers.set(data),
      
error: () => this.error.set('Could not load speakers. Is the backend running?')
    
});
  
}
  
onSearch(value: string) { this.search = value; this.load(); }
  
save() {
    
if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    
const body = this.form.value as Speaker;
    
const id = this.editingId();
    
const req = id ? this.api.update('speakers', id, body) : this.api.create('speakers', body);
    
req.subscribe({
      
next: () => { this.flash(id ? 'Speaker updated' : 'Speaker added'); this.reset(); this.load(); },
      
error: err => this.error.set(err.error?.message || 'Save failed')
    
});
  
}
  
edit(s: Speaker) {
    
this.editingId.set(s.speakerId!);
    
this.form.patchValue(s);
    
this.error.set('');
  
}
  
remove(s: Speaker) {
    
if (!confirm(`Delete speaker ${s.speakerName}?`)) return;
    
this.api.remove('speakers', s.speakerId!).subscribe({
      
next: () => { this.flash('Speaker deleted'); this.load(); },
      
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
