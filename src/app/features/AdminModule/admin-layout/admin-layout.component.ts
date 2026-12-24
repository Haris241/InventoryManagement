import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { BaseApiService } from '../../../services/base-api.service';
import { DataLayerService } from '../../../services/data-layer.service';

@Component({
  selector: 'app-admin-layout',
  imports: [RouterLink, RouterOutlet],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.css',
})
export class AdminLayoutComponent {
  private base = inject(BaseApiService);
  private data = inject(DataLayerService);
  logout() {
    this.data
      .createResponse<void, unknown>('Auth/logout')
      .subscribe({ next: () => this.base.logout(), error: () => this.base.logout() });
  }
}
