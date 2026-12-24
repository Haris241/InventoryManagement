import { DecimalPipe } from '@angular/common';
import {
  Component,
  computed,
  DestroyRef,
  ElementRef,
  effect,
  inject,
  OnDestroy,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { form } from '@angular/forms/signals';
import { FloatLabel } from 'primeng/floatlabel';
import { SelectModule } from 'primeng/select';
import {
  Chart,
  CategoryScale,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import {
  InventoryDashboardData,
  InventoryDashboardSearch,
} from '../../../Models/Inventory/InventoryDashboard.model';
import { DashboardDateFilter } from '../../../Models/Common/Dashboard.model';
import { BaseApiService } from '../../../services/base-api.service';
import { DataLayerService } from '../../../services/data-layer.service';
import { enumToOptions } from '../../../shared/Utility';

Chart.register(
  LineController,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
);

@Component({
  selector: 'app-dashboard',
  imports: [FloatLabel, SelectModule, FormsModule, DecimalPipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnDestroy {
  private readonly dataService = inject(DataLayerService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly base = inject(BaseApiService);

  dashboardData = signal<InventoryDashboardData | null>(null);
  submit = signal(false);
  dashboardFilter = signal(enumToOptions(DashboardDateFilter, true));
  trendCanvas = viewChild<ElementRef<HTMLCanvasElement>>('trendChart');
  private trendChart: Chart | null = null;

  private readonly initialModel: InventoryDashboardSearch = {
    refresh: false,
    filterType: DashboardDateFilter.YearToDate,
  };
  dashboardModel = signal<InventoryDashboardSearch>({ ...this.initialModel });
  dashboardForm = form(this.dashboardModel);

  summaryCards = computed(() => {
    const data = this.dashboardData();
    if (!data) return [];
    return [
      {
        title: 'On-hand quantity',
        value: data.onHandQuantity,
        icon: 'inventory_2',
        accent: 'accent-blue',
      },
      { title: 'Stock value', value: data.stockValue, icon: 'payments', accent: 'accent-violet' },
      {
        title: 'Snapshot-tracked variants',
        value: data.snapshotTrackedVariants,
        icon: 'category',
        accent: 'accent-emerald',
      },
      {
        title: 'Zero-stock variants',
        value: data.zeroStockVariants,
        icon: 'production_quantity_limits',
        accent: 'accent-amber',
      },
      {
        title: 'Negative-stock variants',
        value: data.negativeStockVariants,
        icon: 'warning',
        accent: 'accent-rose',
      },
      {
        title: 'Stock added in period',
        value: data.periodInQuantity,
        icon: 'south_west',
        accent: 'accent-emerald',
      },
      {
        title: 'Stock removed in period',
        value: data.periodOutQuantity,
        icon: 'north_east',
        accent: 'accent-rose',
      },
    ];
  });

  constructor() {
    effect(() => {
      const data = this.dashboardData();
      const canvas = this.trendCanvas();
      if (data && canvas) this.buildTrendChart(canvas.nativeElement, data);
    });
  }

  ngOnInit(): void {
    this.loadDashboardData();
  }

  updateField<K extends keyof InventoryDashboardSearch>(
    field: K,
    value: InventoryDashboardSearch[K],
  ): void {
    this.dashboardModel.update((previous) => ({ ...previous, [field]: value }));
  }

  loadDashboardData(): void {
    this.submit.set(true);
    const search = this.dashboardForm().value();
    this.dataService
      .getAllPost<InventoryDashboardData, InventoryDashboardSearch>(
        'Dashboard/GetInventoryDashboardData',
        search,
      )
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.dashboardData.set(data);
          this.submit.set(false);
          this.updateField('refresh', false);
        },
        error: (err) => {
          this.base.handleError(err, err.error?.message ?? 'Unable to load inventory dashboard.');
          this.submit.set(false);
          this.updateField('refresh', false);
        },
      });
  }

  onSearch(): void {
    this.loadDashboardData();
  }
  refreshData(): void {
    this.updateField('refresh', true);
    this.loadDashboardData();
  }

  formatPeriod(period: string): string {
    const [year, month, day] = period.split('-').map(Number);
    const monthName = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ][month - 1];
    return day === 1 ? `${monthName} ${String(year).slice(-2)}` : `${day} ${monthName}`;
  }

  private buildTrendChart(canvas: HTMLCanvasElement, data: InventoryDashboardData): void {
    this.trendChart?.destroy();
    this.trendChart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: (data.movementTrend ?? []).map((point) => this.formatPeriod(point.period)),
        datasets: [
          {
            label: 'Stock added',
            data: data.movementTrend.map((point) => point.inQuantity),
            borderColor: '#10b981',
            backgroundColor: 'rgba(16,185,129,.08)',
            pointRadius: 2,
            borderWidth: 2,
            tension: 0.35,
            fill: true,
          },
          {
            label: 'Stock removed',
            data: data.movementTrend.map((point) => point.outQuantity),
            borderColor: '#f43f5e',
            backgroundColor: 'rgba(244,63,94,.06)',
            pointRadius: 2,
            borderWidth: 2,
            tension: 0.35,
            fill: true,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { intersect: false, mode: 'index' },
        plugins: {
          legend: { labels: { color: '#a1a1aa', usePointStyle: true, pointStyle: 'circle' } },
          tooltip: { backgroundColor: '#1e1e22', titleColor: '#fff', bodyColor: '#a1a1aa' },
        },
        scales: {
          x: { ticks: { color: '#71717a' }, grid: { color: 'rgba(255,255,255,.04)' } },
          y: {
            beginAtZero: true,
            ticks: { color: '#71717a' },
            grid: { color: 'rgba(255,255,255,.04)' },
          },
        },
      },
    });
  }

  ngOnDestroy(): void {
    this.trendChart?.destroy();
  }
}
