import {
    entityConfirmDeleteButtonSelector,
    entityCreateButtonSelector,
    entityCreateCancelButtonSelector,
    entityCreateSaveButtonSelector,
    entityDeleteButtonSelector,
    entityDetailsBackButtonSelector,
    entityDetailsButtonSelector,
    entityEditButtonSelector,
    entityTableSelector,
} from '../../support/entity';

describe('Candidate e2e test', () => {
  const CandidatePageUrl = '/Candidate';
  const CandidatePageUrlPattern = new RegExp('/Candidate(\\?.*)?$');
  const username = Cypress.env('E2E_USERNAME') ?? 'user';
  const password = Cypress.env('E2E_PASSWORD') ?? 'user';
  const CandidateSample = {};

  let Candidate;

  beforeEach(() => {
    cy.login(username, password);
  });

  beforeEach(() => {
    cy.intercept('GET', '/api/Candidates+(?*|)').as('entitiesRequest');
    cy.intercept('POST', '/api/Candidates').as('postEntityRequest');
    cy.intercept('DELETE', '/api/Candidates/*').as('deleteEntityRequest');
  });

  afterEach(() => {
    if (Candidate) {
      cy.authenticatedRequest({
        method: 'DELETE',
        url: `/api/Candidates/${Candidate.id}`,
      }).then(() => {
        Candidate = undefined;
      });
    }
  });

  it('Candidatees menu should loadCandidates page', () => {
    cy.visit('/');
    cy.clickOnEntityMenuItem('Candidate');
    cy.wait('@entitiesRequest').then(({ response }) => {
      if (response?.body.length === 0) {
        cy.get(entityTableSelector).should('not.exist');
      } else {
        cy.get(entityTableSelector).should('exist');
      }
    });
    cy.getEntityHeading('Candidatee').should('exist');
    cy.url().should('match', CandidatePageUrlPattern);
  });

  describe('Candidatee page', () => {
    describe('create button click', () => {
      beforeEach(() => {
        cy.visit(CandidatePageUrl);
        cy.wait('@entitiesRequest');
      });

      it('should load create Candidatee page', () => {
        cy.get(entityCreateButtonSelector).click();
        cy.url().should('match', new RegExp('/Candidate/new$'));
        cy.getEntityCreateUpdateHeading('Candidatee');
        cy.get(entityCreateSaveButtonSelector).should('exist');
        cy.get(entityCreateCancelButtonSelector).click();
        cy.wait('@entitiesRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(200);
        });
        cy.url().should('match', CandidatePageUrlPattern);
      });
    });

    describe('with existing value', () => {
      beforeEach(() => {
        cy.authenticatedRequest({
          method: 'POST',
          url: '/api/Candidates',
          body: CandidateSample,
        }).then(({ body }) => {
          Candidate = body;

          cy.intercept(
            {
              method: 'GET',
              url: '/api/Candidates+(?*|)',
              times: 1,
            },
            {
              statusCode: 200,
              body: [Candidate],
            },
          ).as('entitiesRequestInternal');
        });

        cy.visit(CandidatePageUrl);

        cy.wait('@entitiesRequestInternal');
      });

      it('detail button click should load details Candidatee page', () => {
        cy.get(entityDetailsButtonSelector).first().click();
        cy.getEntityDetailsHeading('Candidate');
        cy.get(entityDetailsBackButtonSelector).click();
        cy.wait('@entitiesRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(200);
        });
        cy.url().should('match', CandidatePageUrlPattern);
      });

      it('edit button click should load edit Candidatee page and go back', () => {
        cy.get(entityEditButtonSelector).first().click();
        cy.getEntityCreateUpdateHeading('Candidatee');
        cy.get(entityCreateSaveButtonSelector).should('exist');
        cy.get(entityCreateCancelButtonSelector).click();
        cy.wait('@entitiesRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(200);
        });
        cy.url().should('match', CandidatePageUrlPattern);
      });

      it('edit button click should load edit Candidatee page and save', () => {
        cy.get(entityEditButtonSelector).first().click();
        cy.getEntityCreateUpdateHeading('Candidatee');
        cy.get(entityCreateSaveButtonSelector).click();
        cy.wait('@entitiesRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(200);
        });
        cy.url().should('match', CandidatePageUrlPattern);
      });

      it('last delete button click should delete instance of Candidatee', () => {
        cy.get(entityDeleteButtonSelector).last().click();
        cy.getEntityDeleteDialogHeading('Candidate').should('exist');
        cy.get(entityConfirmDeleteButtonSelector).click();
        cy.wait('@deleteEntityRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(204);
        });
        cy.wait('@entitiesRequest').then(({ response }) => {
          expect(response?.statusCode).to.equal(200);
        });
        cy.url().should('match', CandidatePageUrlPattern);

        Candidate = undefined;
      });
    });
  });

  describe('new Candidatee page', () => {
    beforeEach(() => {
      cy.visit(`${CandidatePageUrl}`);
      cy.get(entityCreateButtonSelector).click();
      cy.getEntityCreateUpdateHeading('Candidatee');
    });

    it('should create an instance of Candidatee', () => {
      cy.get(`[data-cy="cv"]`).type('briller vroum');
      cy.get(`[data-cy="cv"]`).should('have.value', 'briller vroum');

      cy.get(entityCreateSaveButtonSelector).click();

      cy.wait('@postEntityRequest').then(({ response }) => {
        expect(response?.statusCode).to.equal(201);
        Candidate = response.body;
      });
      cy.wait('@entitiesRequest').then(({ response }) => {
        expect(response?.statusCode).to.equal(200);
      });
      cy.url().should('match', CandidatePageUrlPattern);
    });
  });
});
