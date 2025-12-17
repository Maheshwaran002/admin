import { Component, inject, Injectable } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { AuthService } from '../../service/auth.service';
import { CredentialsService } from '../../service/credentials.service';

@Injectable({
  providedIn: 'root',
})
@Component({
  selector: 'app-logout-confirmation-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule],
  templateUrl: './logout-confirmation-dialog.component.html',
  styleUrls: ['./logout-confirmation-dialog.component.scss']
})
export class LogoutConfirmationDialogComponent {
  constructor(private dialogRef: MatDialogRef<LogoutConfirmationDialogComponent>,private api:AuthService) { }
private credentialsService=inject(CredentialsService)
  onCancel() {
    this.dialogRef.close(false);
  }
  onConfirm() {
    this.api.logOut().subscribe({
      next:(res)=>{
   
        // console.log(res)
      },
      error:(err)=>{
        // console.log(err)
      }
    })
    this.dialogRef.close(true);
  }
}
