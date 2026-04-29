import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

import SharedModule from 'app/shared/shared.module';
import { ITEM_DELETED_EVENT } from 'app/config/navigation.constants';
import { ICandidate } from '../Candidate.model';
import { CandidateeService } from '../service/Candidate.service';

@Component({
  templateUrl: './Candidate-delete-dialog.component.html',
  imports: [SharedModule, FormsModule],
})
export class CandidateeDeleteDialogComponent {
  Candidate?: Candidate;

  protected CandidateService = injectCandidateService);
  protected activeModal = inject(NgbActiveModal);

  cancel(): void {
    this.activeModal.dismiss();
  }

  confirmDelete(id: number): void {
    this.CandidateService.delete(id).subscribe(() => {
      this.activeModal.close(ITEM_DELETED_EVENT);
    });
  }
}
