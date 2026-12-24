import { Component, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-inventory-workflow-doc',
  imports: [RouterLink],
  templateUrl: './inventory-workflow-doc.component.html',
  styleUrl: './inventory-workflow-doc.component.css',
})
export class InventoryWorkflowDocComponent {
  private title = inject(Title);
  private meta = inject(Meta);
  ngOnInit(): void {
    this.title.setTitle('Inventory Workflow Guide | Harvora ERP');
    this.meta.addTags([
      {
        name: 'description',
        content:
          'Learn how to configure inventory workflows in Harvora ERP, including purchase requisitions, purchase orders, gate entry, GRN, posting points, warehouse transfers, barcodes, and warehouse locations.',
      },
      {
        name: 'keywords',
        content:
          'inventory workflow, GRN workflow, purchase order workflow, gate entry, inventory posting point, warehouse transfer, barcode inventory, warehouse locations, Harvora ERP',
      },
      { name: 'robots', content: 'index, follow' },
      { name: 'author', content: 'Harvora ERP' },
      { property: 'og:title', content: 'Inventory Workflow Guide | Harvora ERP' },
      {
        property: 'og:description',
        content:
          'Configure purchasing, receiving, stock movement, and inventory accounting workflows in Harvora ERP.',
      },
      { property: 'og:type', content: 'article' },
      { property: 'og:site_name', content: 'Harvora ERP' },
      { name: 'twitter:card', content: 'summary' },
      { name: 'twitter:title', content: 'Inventory Workflow Guide | Harvora ERP' },
      {
        name: 'twitter:description',
        content: 'A practical guide to inventory workflow settings in Harvora ERP.',
      },
    ]);
  }
  ngOnDestroy(): void {
    [
      "name='description'",
      "name='keywords'",
      "name='robots'",
      "name='author'",
      "property='og:title'",
      "property='og:description'",
      "property='og:type'",
      "property='og:site_name'",
      "name='twitter:card'",
      "name='twitter:title'",
      "name='twitter:description'",
    ].forEach((selector) => this.meta.removeTag(selector));
  }
}
