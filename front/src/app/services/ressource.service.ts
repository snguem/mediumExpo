import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CoreService } from '../core/coreService/core.service';
import { RessourceModel } from '../models/ressource.model';

@Injectable({
  providedIn: 'root'
})
export class RessourceService extends CoreService<RessourceModel> {

  constructor(http: HttpClient) {
    super(http);
    this.baseUri = 'ressources';
  }
}
