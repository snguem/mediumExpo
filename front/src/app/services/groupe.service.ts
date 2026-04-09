import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CoreService } from '../core/coreService/core.service';
import { GroupeModel } from '../models/groupe.model';

@Injectable({
  providedIn: 'root'
})
export class GroupeService extends CoreService<GroupeModel> {

  constructor(http: HttpClient) {
    super(http);
    this.baseUri = 'groupes';
  }
}
