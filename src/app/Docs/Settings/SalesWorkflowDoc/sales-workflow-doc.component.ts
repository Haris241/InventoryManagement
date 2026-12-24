import { Component, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-sales-workflow-doc',
  imports: [RouterLink],
  templateUrl: './sales-workflow-doc.component.html',
  styleUrl: './sales-workflow-doc.component.css',
})
export class SalesWorkflowDocComponent {
  private title = inject(Title);
  private meta = inject(Meta);
  ngOnInit(): void {
    this.title.setTitle('Sales Workflow and FBR E-Invoice Guide | Harvora ERP');
    this.meta.addTags([
      {
        name: 'description',
        content:
          'Configure the Harvora ERP sales workflow, understand negative stock validation, and set up Pakistan FBR e-invoicing with your bearer token and seller business details.',
      },
      {
        name: 'keywords',
        content:
          'sales workflow, negative stock setting, FBR e-invoice Pakistan, FBR bearer token, NTN CNIC, seller details, POS invoice, Harvora ERP',
      },
      { name: 'robots', content: 'index, follow' },
      { name: 'author', content: 'Harvora ERP' },
      { property: 'og:title', content: 'Sales Workflow and FBR E-Invoice Guide | Harvora ERP' },
      {
        property: 'og:description',
        content:
          'Learn how sales stock checks work and how to configure Pakistan FBR e-invoicing in Harvora ERP.',
      },
      { property: 'og:type', content: 'article' },
      { property: 'og:site_name', content: 'Harvora ERP' },
      { name: 'twitter:card', content: 'summary' },
      { name: 'twitter:title', content: 'Sales Workflow and FBR E-Invoice Guide | Harvora ERP' },
      {
        name: 'twitter:description',
        content: 'A practical guide to sales workflow settings and Pakistan FBR e-invoice setup.',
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
