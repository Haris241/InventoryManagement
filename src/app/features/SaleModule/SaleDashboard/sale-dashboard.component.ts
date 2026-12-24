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
import { DashboardDateFilter } from '../../../Models/Common/Dashboard.model';
import {
  SalesDashboardData,
  SalesDashboardSearch,
} from '../../../Models/Sale/SalesDashboard.model';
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
  selector: 'app-sale-dashboard',
  imports: [FloatLabel, SelectModule, FormsModule, DecimalPipe],
  templateUrl: './sale-dashboard.component.html',
  styleUrl: './sale-dashboard.component.css',
})
export class SaleDashboardComponent implements OnDestroy {
  private readonly dataService = inject(DataLayerService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly base = inject(BaseApiService);

  dashboardData = signal<SalesDashboardData | null>(null);
  submit = signal(false);
  dashboardFilter = signal(enumToOptions(DashboardDateFilter, true));
  trendCanvas = viewChild<ElementRef<HTMLCanvasElement>>('trendChart');
  private trendChart: Chart | null = null;

  private readonly initialModel: SalesDashboardSearch = {
    refresh: false,
    filterType: DashboardDateFilter.YearToDate,
  };
  dashboardModel = signal<SalesDashboardSearch>({ ...this.initialModel });
  dashboardForm = form(this.dashboardModel);

  summaryCards = computed(() => {
    const data = this.dashboardData();
    if (!data) return [];
    return [
      { title: 'Gross sales', value: data.grossSales, icon: 'payments', accent: 'accent-violet' },
      {
        title: 'Sales returns',
        value: data.returnAmount,
        icon: 'assignment_return',
        accent: 'accent-rose',
      },
      { title: 'Net sales', value: data.netSales, icon: 'trending_up', accent: 'accent-emerald' },
      {
        title: 'Approved invoices',
        value: data.invoiceCount,
        icon: 'receipt_long',
        accent: 'accent-blue',
      },
      {
        title: 'Average invoice value',
        value: data.averageInvoiceValue,
        icon: 'calculate',
        accent: 'accent-cyan',
      },
      {
        title: 'Paid on period invoices',
        value: data.paidOnIncludedInvoices,
        icon: 'check_circle',
        accent: 'accent-emerald',
      },
      {
        title: 'Current balance due',
        value: data.currentBalanceDueOnIncludedInvoices,
        icon: 'account_balance_wallet',
        accent: 'accent-amber',
      },
      {
        title: 'Open order backlog',
        value: data.openOrderCount,
        icon: 'pending_actions',
        accent: 'accent-blue',
      },
      {
        title: 'Estimated open order value',
        value: data.estimatedOpenOrderValue,
        icon: 'request_quote',
        accent: 'accent-amber',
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

  updateField<K extends keyof SalesDashboardSearch>(
    field: K,
    value: SalesDashboardSearch[K],
  ): void {
    this.dashboardModel.update((previous) => ({ ...previous, [field]: value }));
  }

  loadDashboardData(): void {
    this.submit.set(true);
    const search = this.dashboardForm().value();
    this.dataService
      .getAllPost<SalesDashboardData, SalesDashboardSearch>(
        'Dashboard/GetSalesDashboardData',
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
          this.base.handleError(err, err.error?.message ?? 'Unable to load sales dashboard.');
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

  private buildTrendChart(canvas: HTMLCanvasElement, data: SalesDashboardData): void {
    this.trendChart?.destroy();
    this.trendChart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: (data.salesTrend ?? []).map((point) => this.formatPeriod(point.period)),
        datasets: [
          {
            label: 'Sales',
            data: data.salesTrend.map((point) => point.sales),
            borderColor: '#8b5cf6',
            backgroundColor: 'rgba(139,92,246,.08)',
            pointRadius: 2,
            borderWidth: 2,
            tension: 0.35,
            fill: true,
          },
          {
            label: 'Returns',
            data: data.salesTrend.map((point) => point.returns),
            borderColor: '#f43f5e',
            backgroundColor: 'rgba(244,63,94,.05)',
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
