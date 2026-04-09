import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CoreService } from '../core/coreService/core.service';
import { UserModel } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class UserService extends CoreService<UserModel> {

  constructor(http: HttpClient) {
    super(http);
    this.baseUri = 'users';
  }
}
