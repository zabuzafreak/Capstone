import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class AuthenticationService {

  private apiBaseUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  public register(user: any) {
    return this.http.post(`${this.apiBaseUrl}/register`, user);
  }

  public login(user: any) {
    return this.http.post(`${this.apiBaseUrl}/login`, user);
  }

  public saveToken(token: string) {
    localStorage.setItem('travlr-token', token);
  }

  public getToken(): string | null {
    return localStorage.getItem('travlr-token');
  }

  public isLoggedIn(): boolean {
    const token = this.getToken();
    return !!token;
  }

  public logout(): void {
    localStorage.removeItem('travlr-token');
  }
}