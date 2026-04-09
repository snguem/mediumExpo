import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { jwtDecode } from 'jwt-decode';
import { environment } from '../../environments/environment';
import { ResponseModel, ErrorModel } from '../models/response.model';
import { TokenModel } from '../models/token.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_URL = environment.baseUrl;
  private currentUserSubject: BehaviorSubject<any>;
  public currentUser?: Observable<TokenModel>;

  
  constructor(private http: HttpClient) {
    if (localStorage.getItem('currentUserPluralpaie')!=null) {
      this.currentUserSubject = new BehaviorSubject<any>(
        JSON.parse(localStorage.getItem('currentUserPluralpaie')!)
      );
    }else{
      this.currentUserSubject = new BehaviorSubject<any>(null);
    }
    this.currentUser = this.currentUserSubject.asObservable();
  }

  public set currentUserValue(value: TokenModel | null) {
    this.currentUserSubject.next(value);
    localStorage.setItem('currentUserPluralpaie', JSON.stringify(value));
  }

  public get currentUserValue(): TokenModel | null{
    return this.currentUserSubject.value;
  }

  public get accessToken(): string | null {
    const currentUser = this.currentUserValue;
    return currentUser?.token || (currentUser as any)?.access_token || null;
  }

  login(credentials: any): Observable<ResponseModel | ErrorModel> {
    return this.http.post<ResponseModel | ErrorModel>(`${this.API_URL}login`, credentials).pipe(
      map((result:ResponseModel | ErrorModel) => {
        const response = result as any;
        const payload = response?.payload ?? response;

        this.currentUserValue = payload;
        return result;
      }),
      catchError(error => {
        return throwError(error);
      })
    );
  }

  register(credentials: any): Observable<ResponseModel | ErrorModel> {
    return this.http.post<ResponseModel | ErrorModel>(`${this.API_URL}register`, credentials).pipe(
      map((result:ResponseModel | ErrorModel) => {
        return result;
      }),
      catchError(error => {
        return throwError(error);
      })
    );
  }

  logout() {
    localStorage.clear();
    this.currentUser = new Observable();
    this.currentUserSubject.next(null);
  }

  isTokenExpired(token?: string): boolean {
    if (!token) token = this.accessToken || undefined;
    if (!token) return true;

    const date = this.getTokenExpirationDate(token);
    if (date === undefined) return false;
    
    return !(date.valueOf() > new Date().valueOf());
  }

  onlyRole(role:String):boolean{
    if (this.currentUserValue?.access?.length == 1) {
      return this.currentUserValue?.access[0] === role;
    }
    return false;
  }

  hasRole(role:String):boolean{
    if (this.currentUserValue?.access != null) {
      for (let i = 0; i < this.currentUserValue!.access!.length; i++) {
        const rl = this.currentUserValue!.access[i];
        if (rl === role) {
          return true;
        }
      }
    }
    return false;
  }


  public getTokenExpirationDate(token: string): Date | undefined {
    try {
      const decoded: any = jwtDecode(token);
      if (decoded.exp === undefined) return undefined;
      
      const date = new Date(0);
      const date_exp = new Date(0);
      date.setUTCSeconds(decoded.iat);
      date_exp.setUTCSeconds(decoded.exp);
      return date_exp;
    } catch (error) {
      return undefined;
    }
  }
}
