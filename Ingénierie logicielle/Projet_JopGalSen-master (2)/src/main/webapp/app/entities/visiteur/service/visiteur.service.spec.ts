import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { sampleWithFullData, sampleWithNewData, sampleWithPartialData, sampleWithRequiredData } from '../Candidate.test-samples';

import { CandidateeService } from './Candidate.service';

const requireRestSample: ICandidatee = {
  ...sampleWithRequiredData,
};

describe('Candidatee Service', () => {
  let service: CandidateeService;
  let httpMock: HttpTestingController;
  let expectedResult: ICandidatee | Candidate[] | boolean | null;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    expectedResult = null;
    service = TestBed.inject(CandidateeService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  describe('Service methods', () => {
    it('should find an element', () => {
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.find(123).subscribe(resp => (expectedResult = resp.body));

      const req = httpMock.expectOne({ method: 'GET' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should create a Candidatee', () => {
      const Candidate = { ...sampleWithNewData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.create(Candidate).subscribe(resp => (expectedResult = resp.body));

      const req = httpMock.expectOne({ method: 'POST' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should update a Candidatee', () => {
      const Candidate = { ...sampleWithRequiredData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.update(Candidate).subscribe(resp => (expectedResult = resp.body));

      const req = httpMock.expectOne({ method: 'PUT' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should partial update a Candidatee', () => {
      const patchObject = { ...sampleWithPartialData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.partialUpdate(patchObject).subscribe(resp => (expectedResult = resp.body));

      const req = httpMock.expectOne({ method: 'PATCH' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should return a list of Candidatee', () => {
      const returnedFromService = { ...requireRestSample };

      const expected = { ...sampleWithRequiredData };

      service.query().subscribe(resp => (expectedResult = resp.body));

      const req = httpMock.expectOne({ method: 'GET' });
      req.flush([returnedFromService]);
      httpMock.verify();
      expect(expectedResult).toMatchObject([expected]);
    });

    it('should delete a Candidatee', () => {
      const expected = true;

      service.delete(123).subscribe(resp => (expectedResult = resp.ok));

      const req = httpMock.expectOne({ method: 'DELETE' });
      req.flush({ status: 200 });
      expect(expectedResult).toBe(expected);
    });

    describe('addCandidateeToCollectionIfMissing', () => {
      it('should add a Candidatee to an empty array', () => {
        const Candidate: Candidate = sampleWithRequiredData;
        expectedResult = service.addCandidateeToCollectionIfMissing([], Candidate);
        expect(expectedResult).toHaveLength(1);
        expect(expectedResult).toContain(Candidate);
      });

      it('should not add a Candidatee to an array that contains it', () => {
        const Candidate: Candidate = sampleWithRequiredData;
        const CandidateCollection: Candidate[] = [
          {
            ...Candidate,
          },
          sampleWithPartialData,
        ];
        expectedResult = service.addCandidateeToCollectionIfMissing(CandidateCollection, Candidate);
        expect(expectedResult).toHaveLength(2);
      });

      it("should add a Candidatee to an array that doesn't contain it", () => {
        const Candidate: Candidate = sampleWithRequiredData;
        const CandidateCollection: Candidate[] = [sampleWithPartialData];
        expectedResult = service.addCandidateeToCollectionIfMissing(CandidateCollection, Candidate);
        expect(expectedResult).toHaveLength(2);
        expect(expectedResult).toContain(Candidate);
      });

      it('should add only unique Candidatee to an array', () => {
        const CandidateArray: Candidate[] = [sampleWithRequiredData, sampleWithPartialData, sampleWithFullData];
        const CandidateCollection: Candidate[] = [sampleWithRequiredData];
        expectedResult = service.addCandidateeToCollectionIfMissing(CandidateCollection, ...CandidateArray);
        expect(expectedResult).toHaveLength(3);
      });

      it('should accept varargs', () => {
        const Candidate: Candidate = sampleWithRequiredData;
        const Candidate2: Candidate = sampleWithPartialData;
        expectedResult = service.addCandidateeToCollectionIfMissing([], Candidate, Candidate2);
        expect(expectedResult).toHaveLength(2);
        expect(expectedResult).toContain(Candidate);
        expect(expectedResult).toContain(Candidate2);
      });

      it('should accept null and undefined values', () => {
        const Candidate: Candidate = sampleWithRequiredData;
        expectedResult = service.addCandidateeToCollectionIfMissing([], null, Candidate, undefined);
        expect(expectedResult).toHaveLength(1);
        expect(expectedResult).toContain(Candidate);
      });

      it('should return initial array if no Candidatee is added', () => {
        const CandidateCollection: Candidate[] = [sampleWithRequiredData];
        expectedResult = service.addCandidateeToCollectionIfMissing(CandidateCollection, undefined, null);
        expect(expectedResult).toEqual(CandidateCollection);
      });
    });

    describe('compareCandidatee', () => {
      it('should return true if both entities are null', () => {
        const entity1 = null;
        const entity2 = null;

        const compareResult = service.compareCandidatee(entity1, entity2);

        expect(compareResult).toEqual(true);
      });

      it('should return false if one entity is null', () => {
        const entity1 = { id: 21785 };
        const entity2 = null;

        const compareResult1 = service.compareCandidatee(entity1, entity2);
        const compareResult2 = service.compareCandidatee(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return false if primaryKey differs', () => {
        const entity1 = { id: 21785 };
        const entity2 = { id: 5296 };

        const compareResult1 = service.compareCandidatee(entity1, entity2);
        const compareResult2 = service.compareCandidatee(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return false if primaryKey matches', () => {
        const entity1 = { id: 21785 };
        const entity2 = { id: 21785 };

        const compareResult1 = service.compareCandidatee(entity1, entity2);
        const compareResult2 = service.compareCandidatee(entity2, entity1);

        expect(compareResult1).toEqual(true);
        expect(compareResult2).toEqual(true);
      });
    });
  });

  afterEach(() => {
    httpMock.verify();
  });
});
