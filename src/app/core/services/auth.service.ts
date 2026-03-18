import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, throwError, map, catchError, tap } from 'rxjs';
import { User, LoginRequest, LoginResponse } from '../interfaces/user.interface';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly API_URL = 'https://dummyjson.com/auth';
  private readonly TOKEN_KEY = 'access_token';
  private readonly USER_KEY = 'user_data';

  private currentUserSignal = signal<User | null>(this.getStoredUser());

  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly isAuthenticated = computed(() => !!this.currentUserSignal());
  readonly userFullName = computed(() => {
    const user = this.currentUserSignal();
    return user ? `${user.firstName} ${user.lastName}` : '';
  });

  login(credentials: LoginRequest): Observable<User> {
    return this.http.post<LoginResponse>(`${this.API_URL}/login`, credentials).pipe(
      map(res => {
        localStorage.setItem(this.TOKEN_KEY, res.accessToken);
        localStorage.setItem(this.USER_KEY, JSON.stringify(res));

        const user: User = {
          id: res.id,
          username: res.username,
          firstName: res.firstName,
          lastName: res.lastName,
          email: res.email,
          image: res.image,
          gender: res.gender,
          accessToken: res.accessToken,
          refreshToken: res.refreshToken
        };

        this.currentUserSignal.set(user);
        return user;
      })
    );
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.currentUserSignal.set(null);
    this.router.navigate(['/auth/login']);
  }

  refreshToken(): Observable<User> {
    const user = this.currentUserSignal();
    if (!user?.refreshToken) return throwError(() => new Error('No refresh token'));

    return this.http.post<LoginResponse>(`${this.API_URL}/refresh`, {
      refreshToken: user.refreshToken,
      expiresInMins: 30
    }).pipe(
      map(res => {
        localStorage.setItem(this.TOKEN_KEY, res.accessToken);
        localStorage.setItem(this.USER_KEY, JSON.stringify(res));

        const updatedUser: User = {
          ...user,
          accessToken: res.accessToken,
          refreshToken: res.refreshToken
        };
        this.currentUserSignal.set(updatedUser);
        return updatedUser;
      })
    );
  }

  getMe(): Observable<User> {
    const token = this.getToken();
    if (!token) return throwError(() => new Error('No access token'));

    return this.http.get<User>(`${this.API_URL}/me`, {
      headers: { Authorization: `Bearer ${token}` }
    }).pipe(
      tap(user => this.currentUserSignal.set({ ...this.currentUserSignal(), ...user }))
    );
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  private setUserFromLoginResponse(res: LoginResponse): User {
    const user: User = {
      id: res.id,
      username: res.username,
      firstName: res.firstName,
      lastName: res.lastName,
      email: res.email,
      image: res.image,
      gender: res.gender,
      accessToken: res.accessToken,
      refreshToken: res.refreshToken
    };

    localStorage.setItem(this.TOKEN_KEY, res.accessToken);
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));

    this.currentUserSignal.set(user);
    return user;
  }

  private getStoredUser(): User | null {
    const data = localStorage.getItem(this.USER_KEY);
    return data ? JSON.parse(data) : null;
  }
}