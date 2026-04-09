import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CoreService } from '../core/coreService/core.service';
import { MembreGroupeModel } from '../models/membre-groupe.model';

@Injectable({
  providedIn: 'root'
})
export class MembreGroupeService extends CoreService<MembreGroupeModel> {

  constructor(http: HttpClient) {
    super(http);
    this.baseUri = 'membre-groupes';
  }
}
