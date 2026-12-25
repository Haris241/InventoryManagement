import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { BaseApiService } from '../../services/base-api.service';
import { DataLayerService } from '../../services/data-layer.service';

@Component({
  selector: 'app-profile-menu',
  imports: [RouterLink],
  templateUrl: './profile-menu.component.html',
  styleUrl: './profile-menu.component.css',
})
export class ProfileMenuComponent {
  collapsed = input(false);

  readonly base = inject(BaseApiService);
  private readonly data = inject(DataLayerService);
  private readonly confirmation = inject(ConfirmationService);

  isOpen = signal(false);

  initials = computed(() => {
    const name = this.base.userName().trim();
    if (!name) return 'A';

    const words = name.split(/\s+/).filter(Boolean);
    return words.length > 1
      ? `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase()
      : words[0].slice(0, 2).toUpperCase();
  });

  profileDescription = computed(() =>
    this.base.hasRole('ERPAdmin') ? 'Platform administrator' : 'Signed in to Harvora ERP',
  );

  toggle() {
    this.isOpen.update((open) => !open);
  }

  close() {
    this.isOpen.set(false);
  }

  logout() {
    this.close();
    this.confirmation.confirm({
      message: 'Are you sure you want to log out?',
      header: 'Logout Confirmation',
      acceptButtonStyleClass: 'p-button-success',
      rejectButtonStyleClass: 'p-button-danger',
      acceptLabel: 'Yes',
      rejectLabel: 'No',
      accept: () => {
        this.data.createResponse<void, unknown>('Auth/logout').subscribe({
          next: () => this.base.logout(),
          error: (error) =>
            this.base.handleError(error, error?.error?.message ?? 'Unable to log out.'),
        });
      },
    });
  }
}
