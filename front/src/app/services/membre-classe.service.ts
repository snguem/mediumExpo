import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CoreService } from '../core/coreService/core.service';
import { MembreClasseModel } from '../models/membre-classe.model';

@Injectable({
  providedIn: 'root'
})
export class MembreClasseService extends CoreService<MembreClasseModel> {

  constructor(http: HttpClient) {
    super(http);
    this.baseUri = 'membre-classes';
  }
}
