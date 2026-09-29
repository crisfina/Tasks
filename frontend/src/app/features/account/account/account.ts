import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../../core/auth/auth.service';
import { UserRead } from '../../../core/auth/auth.models';
import { SessionService } from '../../../core/auth/session';
import { UserStatistics } from '../../../core/statistics/statistics.models';
import { StatisticsService } from '../../../core/statistics/statistics.service';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-account',
  styleUrl: './account.scss',
  templateUrl: './account.html',
})
export class Account implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly session = inject(SessionService);
  private readonly statisticsService = inject(StatisticsService);

  readonly user = signal<UserRead | null>(null);
  readonly statistics = signal<UserStatistics | null>(null);
  readonly personalBalance = signal<number | null>(null);

  readonly isLoading = signal(true);
  readonly isSavingProfile = signal(false);
  readonly isSavingPassword = signal(false);

  readonly errorMessage = signal<string | null>(null);
  readonly statisticsErrorMessage = signal<string | null>(null);
  readonly personalBalanceErrorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  readonly profileForm = this.formBuilder.nonNullable.group({
    username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(255)]],
    color: ['#FFFFFF', [Validators.required, Validators.pattern(/^#[0-9A-Fa-f]{6}$/)]],
  });

  readonly passwordForm = this.formBuilder.nonNullable.group({
    current_password: ['', [Validators.required]],
    new_password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(128)]],
    confirm_password: ['', [Validators.required]],
  });

  ngOnInit(): void {
    this.loadUser();
    this.loadStatistics();
  }

  goHome(): void {
    this.router.navigateByUrl('/home');
  }

  goToPersonalTasks(): void {
    this.router.navigateByUrl('/personales');
  }

  saveProfile(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.isSavingProfile.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.authService.updateCurrentUser(this.profileForm.getRawValue()).subscribe({
      next: user => {
        this.user.set(user);
        this.isSavingProfile.set(false);
        this.successMessage.set('Datos personales actualizados.');
      },
      error: () => {
        this.isSavingProfile.set(false);
        this.errorMessage.set('No se han podido guardar los datos personales.');
      },
    });
  }

  savePassword(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    const value = this.passwordForm.getRawValue();

    if (value.new_password !== value.confirm_password) {
      this.errorMessage.set('Las contraseñas nuevas no coinciden.');
      return;
    }

    this.isSavingPassword.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.authService.updatePassword({
      current_password: value.current_password,
      new_password: value.new_password,
    }).subscribe({
      next: () => {
        this.passwordForm.reset();
        this.isSavingPassword.set(false);
        this.successMessage.set('Contraseña actualizada.');
      },
      error: () => {
        this.isSavingPassword.set(false);
        this.errorMessage.set('No se ha podido cambiar la contraseña.');
      },
    });
  }

  logout(): void {
    this.session.clear();
    this.router.navigateByUrl('/');
  }

  private loadUser(): void {
    this.authService.getCurrentUser().subscribe({
      next: user => {
        this.user.set(user);
        this.profileForm.setValue({
          username: user.username,
          email: user.email,
          color: user.color ?? '#FFFFFF',
        });
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('No se han podido cargar los datos de la cuenta.');
        this.isLoading.set(false);
      },
    });
  }

  private loadStatistics(): void {
    this.statisticsErrorMessage.set(null);
    this.personalBalanceErrorMessage.set(null);

    this.statisticsService.getMyStatistics().subscribe({
      next: statistics => this.statistics.set(statistics),
      error: () => {
        this.statisticsErrorMessage.set('No se han podido cargar las estadísticas.');
      },
    });

    this.statisticsService.getPersonalBalance().subscribe({
      next: balance => this.personalBalance.set(balance),
      error: () => {
        this.personalBalanceErrorMessage.set('No se ha podido cargar el saldo de puntos.');
      },
    });
  }
}