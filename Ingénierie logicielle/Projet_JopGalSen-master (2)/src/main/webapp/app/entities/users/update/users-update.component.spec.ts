import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Subject, from, of } from 'rxjs';

import { ICandidate } from 'app/entities/Candidate/Candidate.model';
import { CandidateeService } from 'app/entities/Candidate/service/Candidate.service';
import { IRecruteur } from 'app/entities/recruteur/recruteur.model';
import { RecruteurService } from 'app/entities/recruteur/service/recruteur.service';
import { IUsers } from '../users.model';
import { UsersService } from '../service/users.service';
import { UsersFormService } from './users-form.service';

import { UsersUpdateComponent } from './users-update.component';

describe('Users Management Update Component', () => {
  let comp: UsersUpdateComponent;
  let fixture: ComponentFixture<UsersUpdateComponent>;
  let activatedRoute: ActivatedRoute;
  let usersFormService: UsersFormService;
  let usersService: UsersService;
  let CandidateService:CandidateService;
  let recruteurService: RecruteurService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [UsersUpdateComponent],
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
      .overrideTemplate(UsersUpdateComponent, '')
      .compileComponents();

    fixture = TestBed.createComponent(UsersUpdateComponent);
    activatedRoute = TestBed.inject(ActivatedRoute);
    usersFormService = TestBed.inject(UsersFormService);
    usersService = TestBed.inject(UsersService);
    CandidateService = TestBed.injectCandidateService);
    recruteurService = TestBed.inject(RecruteurService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('should call Candidate query and add missing value', () => {
      const users: IUsers = { id: 14626 };
      const Candidate: Candidate = { id: 21785 };
      users.Candidate = Candidate;

      const CandidateCollection: Candidate[] = [{ id: 21785 }];
      jest.spyOn(CandidateService, 'query').mockReturnValue(of(new HttpResponse({ body: CandidateCollection })));
      const expectedCollection: ICandidatee[] = [Candidate, ...CandidateCollection];
      jest.spyOn(CandidateService, 'adCandidateToCollectionIfMissing').mockReturnValue(expectedCollection);

      activatedRoute.data = of({ users });
      comp.ngOnInit();

      expect(CandidateService.query).toHaveBeenCalled();
      expect(CandidateService.adCandidateToCollectionIfMissing).toHaveBeenCalledWith(CandidateCollection, Candidate);
      expect(comp.CandidatesCollection).toEqual(expectedCollection);
    });

    it('should call recruteur query and add missing value', () => {
      const users: IUsers = { id: 14626 };
      const recruteur: IRecruteur = { id: 4268 };
      users.recruteur = recruteur;

      const recruteurCollection: IRecruteur[] = [{ id: 4268 }];
      jest.spyOn(recruteurService, 'query').mockReturnValue(of(new HttpResponse({ body: recruteurCollection })));
      const expectedCollection: IRecruteur[] = [recruteur, ...recruteurCollection];
      jest.spyOn(recruteurService, 'addRecruteurToCollectionIfMissing').mockReturnValue(expectedCollection);

      activatedRoute.data = of({ users });
      comp.ngOnInit();

      expect(recruteurService.query).toHaveBeenCalled();
      expect(recruteurService.addRecruteurToCollectionIfMissing).toHaveBeenCalledWith(recruteurCollection, recruteur);
      expect(comp.recruteursCollection).toEqual(expectedCollection);
    });

    it('should update editForm', () => {
      const users: IUsers = { id: 14626 };
      const Candidate: Candidate = { id: 21785 };
      users.Candidate = Candidate;
      const recruteur: IRecruteur = { id: 4268 };
      users.recruteur = recruteur;

      activatedRoute.data = of({ users });
      comp.ngOnInit();

      expect(comp.CandidatesCollection).toContainEqual(Candidate);
      expect(comp.recruteursCollection).toContainEqual(recruteur);
      expect(comp.users).toEqual(users);
    });
  });

  describe('save', () => {
    it('should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<IUsers>>();
      const users = { id: 6956 };
      jest.spyOn(usersFormService, 'getUsers').mockReturnValue(users);
      jest.spyOn(usersService, 'update').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ users });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.next(new HttpResponse({ body: users }));
      saveSubject.complete();

      // THEN
      expect(usersFormService.getUsers).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
      expect(usersService.update).toHaveBeenCalledWith(expect.objectContaining(users));
      expect(comp.isSaving).toEqual(false);
    });

    it('should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<IUsers>>();
      const users = { id: 6956 };
      jest.spyOn(usersFormService, 'getUsers').mockReturnValue({ id: null });
      jest.spyOn(usersService, 'create').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ users: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.next(new HttpResponse({ body: users }));
      saveSubject.complete();

      // THEN
      expect(usersFormService.getUsers).toHaveBeenCalled();
      expect(usersService.create).toHaveBeenCalled();
      expect(comp.isSaving).toEqual(false);
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('should set isSaving to false on error', () => {
      // GIVEN
      const saveSubject = new Subject<HttpResponse<IUsers>>();
      const users = { id: 6956 };
      jest.spyOn(usersService, 'update').mockReturnValue(saveSubject);
      jest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ users });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving).toEqual(true);
      saveSubject.error('This is an error!');

      // THEN
      expect(usersService.update).toHaveBeenCalled();
      expect(comp.isSaving).toEqual(false);
      expect(comp.previousState).not.toHaveBeenCalled();
    });
  });

  describe('Compare relationships', () => {
    describe('compareCandidatee', () => {
      it('should forward to CandidateService', () => {
        const entity = { id: 21785 };
        const entity2 = { id: 5296 };
        jest.spyOn(CandidateService, 'comparCandidate');
        comp.compareCandidatee(entity, entity2);
        expect(CandidateService.comparCandidate).toHaveBeenCalledWith(entity, entity2);
      });
    });

    describe('compareRecruteur', () => {
      it('should forward to recruteurService', () => {
        const entity = { id: 4268 };
        const entity2 = { id: 10028 };
        jest.spyOn(recruteurService, 'compareRecruteur');
        comp.compareRecruteur(entity, entity2);
        expect(recruteurService.compareRecruteur).toHaveBeenCalledWith(entity, entity2);
      });
    });
  });
});
