import { TestBed } from '@angular/core/testing';

import { sampleWithNewData, sampleWithRequiredData } from '../Candidate.test-samples';


describe('Candidatee Form Service', () => {
  let service: CandidateeFormService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CandidateeFormService);
  });

  describe('Service methods', () => {
    describe('createCandidateeFormGroup', () => {
      it('should create a new form with FormControl', () => {
        const formGroup = service.createCandidateeFormGroup();

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            cv: expect.any(Object),
          }),
        );
      });

      it('passing ICandidatee should create a new form with FormGroup', () => {
        const formGroup = service.createCandidateeFormGroup(sampleWithRequiredData);

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            cv: expect.any(Object),
          }),
        );
      });
    });

    describe('getCandidatee', () => {
      it('should return NewCandidatee for defaultCandidate initial value', () => {
        const formGroup = service.createCandidateeFormGroup(sampleWithNewData);

        const Candidate = service.geCandidate(formGroup) as any;

        expect(Candidate).toMatchObject(sampleWithNewData);
      });

      it('should return NewCandidatee for emptyCandidate initial value', () => {
        const formGroup = service.createCandidateeFormGroup();

        const Candidate = service.geCandidate(formGroup) as any;

        expect(Candidate).toMatchObject({});
      });

      it('should return ICandidatee', () => {
        const formGroup = service.createCandidateeFormGroup(sampleWithRequiredData);

        const Candidate = service.geCandidate(formGroup) as any;

        expect(Candidate).toMatchObject(sampleWithRequiredData);
      });
    });

    describe('resetForm', () => {
      it('passing ICandidatee should not enable id FormControl', () => {
        const formGroup = service.createCandidateeFormGroup();
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, sampleWithRequiredData);

        expect(formGroup.controls.id.disabled).toBe(true);
      });

      it('passing NewCandidatee should disable id FormControl', () => {
        const formGroup = service.createCandidateeFormGroup(sampleWithRequiredData);
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, { id: null });

        expect(formGroup.controls.id.disabled).toBe(true);
      });
    });
  });
});
