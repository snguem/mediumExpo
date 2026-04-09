import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CoreService } from '../core/coreService/core.service';
import { SupplementInvitationModel } from '../models/supplement-invitation.model';

@Injectable({
  providedIn: 'root'
})
export class SupplementInvitationService extends CoreService<SupplementInvitationModel> {
  constructor(http: HttpClient) {
    super(http);
    this.baseUri = 'supplement-invitations';
  }
}
