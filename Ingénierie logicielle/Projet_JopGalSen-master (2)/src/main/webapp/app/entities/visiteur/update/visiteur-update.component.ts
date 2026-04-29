import { Component, OnInit, inject } from '@angular/core';
import { HttpResponse } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';

import SharedModule from 'app/shared/shared.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { ICandidate } from '../Candidate.model';
import { CandidateeService } from '../service/Candidate.service';
import { CandidateeFormGroup,CandidateFormService } from './Candidate-form.service';

@Component({
  selector: 'jhi-Candidate-update',
  templateUrl: './Candidate-update.component.html',
  imports: [SharedModule, FormsModule, ReactiveFormsModule],
})
export class CandidateeUpdateComponent implements OnInit {
  isSaving = false;
  Candidate: Candidate | null = null;

  protected CandidateService = injectCandidateService);
  protected CandidateFormService = injectCandidateFormService);
  protected activatedRoute = inject(ActivatedRoute);

  // eslint-disable-next-line @typescript-eslint/member-ordering
  editForm: CandidateeFormGroup = this.CandidateFormService.creaCandidateateFormGroup();

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ Candidate }) => {
      this.Candidate = Candidate;
      if (Candidate) {
        this.updateForm(Candidate);
      }
    });
  }

  previousState(): void {
    window.history.back();
  }

  save(): void {
    this.isSaving = true;
    const Candidate = this.CandidateFormService.gCandidateate(this.editForm);
    if (Candidate.id !== null) {
      this.subscribeToSaveResponse(this.CandidateService.update(Candidate));
    } else {
      this.subscribeToSaveResponse(this.CandidateService.create(Candidate));
    }
  }

  protected subscribeToSaveResponse(result: Observable<HttpResponse<ICandidatee>>): void {
    result.pipe(finalize(() => this.onSaveFinalize())).subscribe({
      next: () => this.onSaveSuccess(),
      error: () => this.onSaveError(),
    });
  }

  protected onSaveSuccess(): void {
    this.previousState();
  }

  protected onSaveError(): void {
    // Api for inheritance.
  }

  protected onSaveFinalize(): void {
    this.isSaving = false;
  }

  protected updateForm(Candidate: Candidate): void {
    this.Candidate = Candidate;
    this.CandidateFormService.resetForm(this.editForm, Candidate);
  }
}
