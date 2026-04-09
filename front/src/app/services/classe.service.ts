import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CoreService } from '../core/coreService/core.service';
import { ClasseModel } from '../models/classe.model';

@Injectable({
  providedIn: 'root'
})
export class ClasseService extends CoreService<ClasseModel> {

  constructor(http: HttpClient) {
    super(http);
    this.baseUri = 'classes';
  }
}
