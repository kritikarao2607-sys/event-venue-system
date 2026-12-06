import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Venue } from '../../models';

@Component({
  selector: 'app-venues',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './venues.html'
})
export class Venues implements OnInit {
  private api = inject(ApiService);
  private fb = inject(FormBuilder);

  venues = signal<Venue[]>([]);
  editingId = signal<number | null>(null);
  message = signal('');
  error = signal('');
  search = '';

  form = this.fb.group({
    venueCode: ['', [Validators.required, Validators.maxLength(20)]],
    venueName: ['', [Validators.required, Validators.maxLength(100)]],
    address: [''],
    city: ['', Validators.required],
    capacity: [null as number | null, [Validators.required, Validators.min(1)]],
    facilities: ['']
  });

  ngOnInit() { this.load(); }

  load() {
    this.api.list<Venue>('venues', { search: this.search }).subscribe({
      next: data => this.venues.set(data),
      error: () => this.error.set('Could not load venues. Is the backend running?')
    });
  }

  onSearch(value: string) { this.search = value; this.load(); }

  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const body = this.form.value as Venue;
    const id = this.editingId();
    const req = id ? this.api.update('venues', id, body) : this.api.create('venues', body);
    req.subscribe({
      next: () => { this.flash(id ? 'Venue updated' : 'Venue added'); this.reset(); this.load(); },
      error: err => this.error.set(err.error?.message || 'Save failed')
    });
  }

  edit(v: Venue) {
    this.editingId.set(v.venueId!);
    this.form.patchValue(v);
    this.error.set('');
  }

  remove(v: Venue) {
    if (!confirm(`Delete venue ${v.venueName}?`)) return;
    this.api.remove('venues', v.venueId!).subscribe({
      next: () => { this.flash('Venue deleted'); this.load(); },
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