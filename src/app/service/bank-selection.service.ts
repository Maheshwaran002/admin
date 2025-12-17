import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BankSelectionService {
  private bankSelected = new BehaviorSubject<boolean>(false);
  isBankSelected$ = this.bankSelected.asObservable();

  setBankSelected(selected: boolean) {
    this.bankSelected.next(selected);
  }
}
