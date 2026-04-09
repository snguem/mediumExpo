import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CoreService } from '../core/coreService/core.service';
import { InvitationModel } from '../models/invitation.model';

@Injectable({
  providedIn: 'root'
})
export class InvitationService extends CoreService<InvitationModel> {

  constructor(http: HttpClient) {
    super(http);
    this.baseUri = 'invitations';
  }

  accept(id: number): Observable<any> {
    return this.http.post(`${this.baseUrl}${this.baseUri}/${id}/accept`, {});
  }

  decline(id: number): Observable<any> {
    return this.http.post(`${this.baseUrl}${this.baseUri}/${id}/decline`, {});
  }
}
