import { Injectable } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

import { ICandidate, NewCandidate } from '../Candidate.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts ICandidatee for edit and NeCandidateFormGroupInput for create.
 */
type CandidateeFormGroupInput = Candidate | PartialWithRequiredKeyOf<NCandidateate>;

type CandidateeFormDefaults = Pick<NeCandidate, 'id'>;

type CandidateeFormGroupContent = {
  id: FormControl<ICandidatee['id'] | NeCandidate['id']>;
  cv: FormControl<ICandidatee['cv']>;
};

export type CandidateeFormGroup = FormGroupCandidateFormGroupContent>;

@Injectable({ providedIn: 'root' })
export class CandidateeFormService {
  createCandidateeFormGroup(CandidateCandidateateFormGroupInput = { id: null }CandidatedateFormGroup {
    const CandidateRawValue = {
      ...this.getFormDefaults(),
      ...Candidate,
    };
    return new FormGroup<CandidateeFormGroupContent>({
      id: new FormControl(
        { value: CandidateRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        },
      ),
      cv: new FormControl(CandidateRawValue.cv),
    });
  }

  getCandidatee(form:CandidateFormGroup):Candidateate | Candidatedate {
    return form.getRawValue() as ICandidatee | NeCandidate;
  }

  resetForm(form: CandidateeFormGroup, CandidateCandidateateFormGroupInput): void {
    const CandidateRawValue = { ...this.getFormDefaults(), ...Candidate };
    form.reset(
      {
        ...CandidateRawValue,
        id: { value: CandidateRawValue.id, disabled: true },
      } as any /* cast to workaround https://github.com/angular/angular/issues/46458 */,
    );
  }

  private getFormDefaults(): CandidateeFormDefaults {
    return {
      id: null,
    };
  }
}
