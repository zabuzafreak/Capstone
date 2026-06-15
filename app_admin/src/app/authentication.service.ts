import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class AuthenticationService {

  private apiBaseUrl = 'http://localhost:3000/api';
  private tokenKey = 'tcg-event-token';

  constructor(private http: HttpClient) {}

  public register(user: any) {
    return this.http.post(`${this.apiBaseUrl}/register`, user);
  }

  public login(user: any) {
    return this.http.post(`${this.apiBaseUrl}/login`, user);
  }

  public me() {
    return this.http.get(`${this.apiBaseUrl}/me`);
  }

  public saveToken(token: string) {
    localStorage.setItem(this.tokenKey, token);
  }

  public getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  public isLoggedIn(): boolean {
    const token = this.getToken();
    return !!token;
  }

  public currentUser(): any | null {
    const token = this.getToken();

    if (!token) {
      return null;
    }

    try {
      const payload = token.split('.')[1];
      return JSON.parse(atob(payload));
    } catch {
      return null;
    }
  }

  public hasRole(roles: string[]): boolean {
    const user = this.currentUser();
    const userRoles = user?.roles || [];

    return userRoles.some((role: string) => roles.includes(role));
  }

  public logout(): void {
    localStorage.removeItem(this.tokenKey);
  }
}
