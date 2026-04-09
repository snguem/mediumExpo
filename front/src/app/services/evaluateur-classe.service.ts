import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CoreService } from '../core/coreService/core.service';
import { EvaluateurClasseModel } from '../models/evaluateur-classe.model';

@Injectable({
  providedIn: 'root'
})
export class EvaluateurClasseService extends CoreService<EvaluateurClasseModel> {

  constructor(http: HttpClient) {
    super(http);
    this.baseUri = 'evaluateur-classes';
  }
}
