import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CoreService } from '../core/coreService/core.service';
import { DevoirModel } from '../models/devoir.model';

@Injectable({
  providedIn: 'root'
})
export class DevoirService extends CoreService<DevoirModel> {

  constructor(http: HttpClient) {
    super(http);
    this.baseUri = 'devoirs';
  }
}
