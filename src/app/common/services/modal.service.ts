import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ModalService {
  // Subject to emit the modal ID to be opened
  private openModalSubject = new Subject<string>();
  openModal$ = this.openModalSubject.asObservable();

  constructor() { }

  openModal(modalId: string) {
    this.openModalSubject.next(modalId);
  }
}
