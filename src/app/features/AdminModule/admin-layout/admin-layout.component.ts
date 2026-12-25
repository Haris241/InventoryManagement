import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { ProfileMenuComponent } from '../../../shared/profile-menu/profile-menu.component';

@Component({
  selector: 'app-admin-layout',
  imports: [RouterLink, RouterOutlet, ProfileMenuComponent],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.css',
})
export class AdminLayoutComponent {}
