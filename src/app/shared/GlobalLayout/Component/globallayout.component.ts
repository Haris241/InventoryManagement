import { Component, computed, inject, signal } from '@angular/core';
import {
  ActivatedRoute,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { LoadingService } from '../../../services/loading.service';
import { NotificationService } from '../../../services/notification.service';
import { SignalIrService } from '../../../services/signal-ir.service';
import { ModuleLayoutConfig, NavGroup } from '../ConfigFiles/nav-config.model';
import { NotificationsComponent } from '../../notifications/notifications.component';
import { CommonModule } from '@angular/common';
import { LayoutFormRequestDto } from '../../../Models/ClientSetting.model';
import { ProfileMenuComponent } from '../../profile-menu/profile-menu.component';

@Component({
  selector: 'app-globallayout',
  imports: [
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    CommonModule,
    NotificationsComponent,
    ProfileMenuComponent,
  ],
  templateUrl: './globallayout.component.html',
  styleUrl: './globallayout.component.css',
})
export class GloballayoutComponent {
  private routeInfo = inject(ActivatedRoute);
  private router = inject(Router);

  themeService = inject(LoadingService);
  protected readonly notifState = inject(NotificationService);
  protected readonly signalIr = inject(SignalIrService);
  settings = signal<Record<string, boolean> | null>(null);

  // ---- config comes from route data, so this stays generic ----
  private layoutConfig = toSignal(
    this.routeInfo.data.pipe(map((d) => d['layoutConfig'] as ModuleLayoutConfig)),
    { requireSync: true },
  );
  moduleLabel = computed(() => this.layoutConfig().moduleLabel);
  menuGroups = computed(() => this.layoutConfig().menuGroups);

  // Plug permission filtering in here later — for now it just passes config through
  // so nothing changes in behavior until you wire up a PermissionsService.
  visibleMenuGroups = computed(() => {
    const settings = this.settings();
    const allowed = (flag?: string) => !flag || !settings || !!settings[flag];

    return this.menuGroups()
      .filter((g) => allowed(g.permissionKey))
      .map((g) =>
        g.children ? { ...g, children: g.children.filter((c) => allowed(c.permissionKey)) } : g,
      )
      .filter((g) => !g.children || g.children.length > 0);
  });
  // ---- everything below is unchanged from your original ----
  isCollapsed = signal(false);
  isMobile = signal(false);
  openDropdown = signal<string | null>(null); // replaces isCOADropdown/isVoucherDropdown/isSettingDropdown
  isMobileSidebarOpen = computed(() => this.isMobile() && !this.isCollapsed());
  screenSize = window.matchMedia('(max-width: 768px)');
  showNotifications = signal(false);
  ngOnInit() {
    this.signalIr.startConnection();
    const settingsKey = this.layoutConfig().moduleSettingsKey;
    const request: LayoutFormRequestDto = settingsKey ? { [settingsKey]: true } : {};

    this.notifState.getLayoutForm(request).subscribe({
      next: (data) => {
        this.notifState.setNotifications(data.notifications ?? []);
        this.settings.set(
          settingsKey ? ((data[settingsKey] as unknown as Record<string, boolean>) ?? null) : null,
        );
      },
    });
    if (this.screenSize.matches) {
      this.isMobile.set(true);
      this.isCollapsed.set(true);
    }
    this.screenSize.addEventListener('change', (e) => {
      this.isMobile.set(e.matches);
      this.isCollapsed.set(e.matches);
    });
  }

  isActiveGroup(group: NavGroup): boolean {
    const currentUrl = this.router.url;
    return group.children?.some((c) => currentUrl.startsWith(c.route)) ?? false;
  }

  isDropdownOpen(key: string): boolean {
    return this.openDropdown() === key;
  }

  toggleDropdown(key: string) {
    this.openDropdown.update((cur) => (cur === key ? null : key));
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

  toggleNotifications() {
    this.showNotifications.update((v) => !v);
  }
}
