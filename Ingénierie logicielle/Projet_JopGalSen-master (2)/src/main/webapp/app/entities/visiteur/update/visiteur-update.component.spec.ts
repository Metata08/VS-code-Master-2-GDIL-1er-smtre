import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Subject, from, of } from 'rxjs';

import { CandidateService } from '../service/Candidate.service';
import { ICandidatee } from '../Candidate.model';
import { CandidateeFormService } from './Candidate-form.service';

import { CandidateeUpdateComponent } from './Candidate-update.component';

describe('Candidatee Management Update Component', () => {
  let comp: CandidateeUpdateComponent;
  let fixture: ComponentFixture<CandidateeUpdateComponent>;
  let activatedRoute: ActivatedRoute;
  let CandidateFormService:CandidateFormService;
  let CandidateService:CandidateService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CandidateeUpdateComponent],
      providers: [
        provideHttpClient(),
        FormBuilder,
        {
          provide: ActivatedRoute,
          useValue: {
            params: from([{}]),
          },
        },
      ],
    })
      .overrideTemplate(CandidateeUpdateComponent, '')
      .compileComponents();

    fixture = TestBed.createComponent(CandidateeUpdateComponent);
    activatedRoute = TestBed.inject(ActivatedRoute);
    CandidateFormService = TestBed.injectCandidateFormService);
    CandidateService = TestBed.injectCandidateService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('should update editForm', () => {
      const Candidate: Candidate = { id: 5296 };

      activatedRoute.data = of({ Candidate });
      comp.ngOnInit();

      expect(comp.Candidate).toEqual(Candidate);
    });
  });

  describe('save', () => {
    it('should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<ICandidatee>>();
      const Candidate = { id: 21785 };
      jest.spyOn(CandidateFormService, 'geCandidate').mockReturnValue(Candidate);
      jest.spyOn(CandidateService, 'update').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ Candidate });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.next(new HttpResponse({ body: Candidate }));
      saveSubject.complete();

      // THEN
      expect(CandidateFormService.geCandidate).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
      expect(CandidateService.update).toHaveBeenCalledWith(expect.objectContaining(Candidate));
      expect(comp.isSaving).toEqual(false);
    });

    it('should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<ICandidatee>>();
      const Candidate = { id: 21785 };
      jest.spyOn(CandidateFormService, 'geCandidate').mockReturnValue({ id: null });
      jest.spyOn(CandidateService, 'create').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ Candidate: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.next(new HttpResponse({ body: Candidate }));
      saveSubject.complete();

      // THEN
      expect(CandidateFormService.geCandidate).toHaveBeenCalled();
      expect(CandidateService.create).toHaveBeenCalled();
      expect(comp.isSaving).toEqual(false);
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('should set isSaving to false on error', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<ICandidatee>>();
      const Candidate = { id: 21785 };
      jest.spyOn(CandidateService, 'update').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ Candidate });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.error('This is an error!');

      // THEN
      expect(CandidateService.update).toHaveBeenCalled();
      expect(comp.isSaving).toEqual(false);
      expect(comp.previousState).not.toHaveBeenCalled();
    });
  });
});
