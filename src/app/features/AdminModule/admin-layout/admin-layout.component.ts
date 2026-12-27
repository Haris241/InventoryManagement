import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LoadingService } from '../../../services/loading.service';
import { ProfileMenuComponent } from '../../../shared/profile-menu/profile-menu.component';

interface AdminNavItem {
  label: string;
  route: string;
  icon: string;
}

@Component({
  selector: 'app-admin-layout',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, CommonModule, ProfileMenuComponent],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.css',
})
export class AdminLayoutComponent {
  themeService = inject(LoadingService);

  menuItems: AdminNavItem[] = [
    { label: 'Dashboard', route: '/Admin/dashboard', icon: 'dashboard' },
    { label: 'Clients', route: '/Admin/clients', icon: 'business' },
    { label: 'Modules', route: '/Admin/modules', icon: 'extension' },
    { label: 'Module Prices', route: '/Admin/module-prices', icon: 'payments' },
    { label: 'Contact Inbox', route: '/Admin/contacts', icon: 'contact_mail' },
  ];

  isCollapsed = signal(false);
  isMobile = signal(false);
  isMobileSidebarOpen = computed(() => this.isMobile() && !this.isCollapsed());
  screenSize = window.matchMedia('(max-width: 768px)');

  ngOnInit() {
    if (this.screenSize.matches) {
      this.isMobile.set(true);
      this.isCollapsed.set(true);
    }
    this.screenSize.addEventListener('change', (e) => {
      this.isMobile.set(e.matches);
      this.isCollapsed.set(e.matches);
    });
  }

  toogleSidebar() {
    this.isCollapsed.update((v) => !v);
  }

  closeMobileSidebar() {
    if (this.isMobile()) {
      this.isCollapsed.set(true);
    }
  }

  onSelectMobile() {
    if (this.isMobile()) {
      this.isCollapsed.set(true);
    }
  }

  ChangeTheme() {
    this.themeService.toggleTheme();
  }
}
