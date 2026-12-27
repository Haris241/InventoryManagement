import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminContactSearch, PlatformAdminContact } from '../../../Models/Admin.model';
import { PaginationService } from '../../../services/pagination.service';
import { AdminService } from '../../../services/Admin/admin.service';
import { BaseApiService } from '../../../services/base-api.service';

@Component({
  selector: 'app-admin-contact-inbox',
  imports: [DatePipe, FormsModule],
  templateUrl: './contact-inbox.component.html',
  styleUrl: './contact-inbox.component.css',
})
export class ContactInboxComponent {
  private readonly admin = inject(AdminService);
  private readonly base = inject(BaseApiService);
  private readonly pagination = inject(PaginationService);

  messages = signal<PlatformAdminContact[]>([]);
  hasNextPage = signal(false);
  hasPreviousPage = signal(false);
  nextCursor = signal<string | null>(null);
  previousCursor = signal<string | null>(null);
  loading = signal(false);
  readFilter = signal<'all' | 'unread' | 'read'>('all');
  searchTerm = signal('');
  updatingId = signal<number | null>(null);
  private readonly initialSearch: AdminContactSearch = {
    isRead: null,
    search: '',
    nextCursor: null,
    previousCursor: null,
  };

  ngOnInit() {
    this.loadMessages();
  }

  loadMessages() {
    this.loading.set(true);
    const filter = this.readFilter();
    const search: AdminContactSearch = {
      ...this.initialSearch,
      isRead: filter === 'all' ? null : filter === 'read',
      search: this.searchTerm().trim(),
      nextCursor: this.nextCursor(),
      previousCursor: this.previousCursor(),
    };

    this.pagination
      .getDataCursor<PlatformAdminContact, AdminContactSearch>('admin/contacts/GetAll', search)
      .subscribe({
        next: (result) => {
          this.messages.set(result.data ?? []);
          this.hasNextPage.set(result.hasNextPage);
          this.hasPreviousPage.set(result.hasPreviousPage);
          this.nextCursor.set(result.nextCursor);
          this.previousCursor.set(result.previousCursor);
          this.loading.set(false);
        },
        error: (error) => {
          this.base.handleError(error, error.error?.message ?? 'Unable to load contact messages.');
          this.loading.set(false);
        },
      });
  }

  applyFilters() {
    this.nextCursor.set(null);
    this.previousCursor.set(null);
    this.loadMessages();
  }

  previousPage() {
    if (!this.hasPreviousPage()) return;
    this.nextCursor.set(null);
    this.loadMessages();
  }

  nextPage() {
    if (!this.hasNextPage()) return;
    this.previousCursor.set(null);
    this.loadMessages();
  }

  markAsRead(message: PlatformAdminContact) {
    if (message.isRead || this.updatingId() !== null) return;

    this.updatingId.set(message.id);
    this.admin.markContactAsRead(message.id).subscribe({
      next: () => {
        this.base.globalMessage('success', 'Message marked as read.', false);
        this.updatingId.set(null);
        this.nextCursor.set(null);
        this.previousCursor.set(null);
        this.loadMessages();
      },
      error: (error) => {
        this.base.handleError(error, error.error?.message ?? 'Unable to update message status.');
        this.updatingId.set(null);
      },
    });
  }
}
