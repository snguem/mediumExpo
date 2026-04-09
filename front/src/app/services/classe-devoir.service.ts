import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CoreService } from '../core/coreService/core.service';
import { ClasseDevoirModel } from '../models/classe-devoir.model';

@Injectable({
  providedIn: 'root'
})
export class ClasseDevoirService extends CoreService<ClasseDevoirModel> {

  constructor(http: HttpClient) {
    super(http);
    this.baseUri = 'classe-devoirs';
  }
}
