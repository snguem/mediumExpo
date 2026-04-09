import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CoreService } from '../core/coreService/core.service';
import { ProfilModel } from '../models/profil.model';

@Injectable({
  providedIn: 'root'
})
export class ProfilService extends CoreService<ProfilModel> {

  constructor(http: HttpClient) {
    super(http);
    this.baseUri = 'profils';
  }
}
