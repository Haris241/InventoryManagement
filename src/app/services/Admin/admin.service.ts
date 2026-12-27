import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  PlatformAdminContact,
  PlatformModule,
  PlatformModulePrice,
  PlatformModulePriceRequest,
  PlatformModuleRequest,
} from '../../Models/Admin.model';
import { DataLayerService } from '../data-layer.service';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly data = inject(DataLayerService);

  getModules(): Observable<PlatformModule[]> {
    return this.data.getAll<PlatformModule[]>('admin/modules');
  }

  getModule(id: number): Observable<PlatformModule> {
    return this.data.getAll<PlatformModule>(`admin/modules/${id}`);
  }

  createModule(request: PlatformModuleRequest): Observable<PlatformModule> {
    return this.data.createResponse<PlatformModuleRequest, PlatformModule>(
      'admin/modules',
      request,
    );
  }

  updateModule(request: PlatformModuleRequest): Observable<PlatformModule> {
    return this.data.editResponse<PlatformModuleRequest, PlatformModule>(
      'admin/modules',
      String(request.id),
      request,
    );
  }

  getModulePrice(id: number): Observable<PlatformModulePrice> {
    return this.data.getAll<PlatformModulePrice>(`admin/module-prices/${id}`);
  }

  createModulePrice(request: PlatformModulePriceRequest): Observable<PlatformModulePrice> {
    return this.data.createResponse<PlatformModulePriceRequest, PlatformModulePrice>(
      'admin/module-prices',
      request,
    );
  }

  updateModulePrice(request: PlatformModulePriceRequest): Observable<PlatformModulePrice> {
    return this.data.editResponse<PlatformModulePriceRequest, PlatformModulePrice>(
      'admin/module-prices',
      String(request.id),
      request,
    );
  }

  markContactAsRead(id: number): Observable<PlatformAdminContact> {
    return this.data.editResponse<unknown, PlatformAdminContact>(
      'admin/contacts',
      `${id}/read`,
      {},
    );
  }
}
