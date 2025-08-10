import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor() {
    // Vérifier si un utilisateur est déjà connecté au démarrage
    this.checkStoredUser();
  }

  private checkStoredUser(): void {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        this.currentUserSubject.next(user);
      } catch (error) {
        console.error('Erreur lors du parsing des données utilisateur:', error);
        localStorage.removeItem('currentUser');
      }
    }
  }

  register(userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }): Observable<User> {
    return new Observable(observer => {
      // Simuler un délai réseau
      setTimeout(() => {
        // Vérifier si l'email existe déjà
        const existingUsers = this.getStoredUsers();
        const userExists = existingUsers.find(u => u.email === userData.email);
        
        if (userExists) {
          observer.error('Un utilisateur avec cet email existe déjà');
          return;
        }

        // Créer le nouvel utilisateur
        const newUser: User = {
          id: this.generateId(),
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          createdAt: new Date(),
          updatedAt: new Date()
        };

        // Sauvegarder l'utilisateur
        existingUsers.push(newUser);
        localStorage.setItem('users', JSON.stringify(existingUsers));

        // Connecter l'utilisateur
        this.login(userData.email, userData.password).subscribe({
          next: (user) => observer.next(user),
          error: (error) => observer.error(error)
        });
      }, 1000);
    });
  }

  login(email: string, password: string): Observable<User> {
    return new Observable(observer => {
      setTimeout(() => {
        const users = this.getStoredUsers();
        const user = users.find(u => u.email === email);
        
        if (!user) {
          observer.error('Email ou mot de passe incorrect');
          return;
        }

        // En production, on vérifierait le mot de passe
        // Pour cette démo, on accepte n'importe quel mot de passe
        
        // Sauvegarder la session
        localStorage.setItem('currentUser', JSON.stringify(user));
        this.currentUserSubject.next(user);
        
        observer.next(user);
        observer.complete();
      }, 1000);
    });
  }

  logout(): void {
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  isAuthenticated(): boolean {
    return this.currentUserSubject.value !== null;
  }

  private getStoredUsers(): User[] {
    const stored = localStorage.getItem('users');
    return stored ? JSON.parse(stored) : [];
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  updateUserProfile(userId: string, updates: Partial<User>): Observable<User> {
    return new Observable(observer => {
      setTimeout(() => {
        const users = this.getStoredUsers();
        const userIndex = users.findIndex(u => u.id === userId);
        
        if (userIndex === -1) {
          observer.error('Utilisateur non trouvé');
          return;
        }

        // Mettre à jour l'utilisateur
        users[userIndex] = {
          ...users[userIndex],
          ...updates,
          updatedAt: new Date()
        };

        // Sauvegarder
        localStorage.setItem('users', JSON.stringify(users));
        
        // Mettre à jour la session courante
        const currentUser = this.getCurrentUser();
        if (currentUser && currentUser.id === userId) {
          const updatedUser = users[userIndex];
          localStorage.setItem('currentUser', JSON.stringify(updatedUser));
          this.currentUserSubject.next(updatedUser);
        }

        observer.next(users[userIndex]);
        observer.complete();
      }, 500);
    });
  }
}
