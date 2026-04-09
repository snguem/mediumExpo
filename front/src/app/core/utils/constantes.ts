
export enum APP_STATUS {
  ok = "OK",
  account_locked = "ACCOUNT_LOCKED",
  erreur_requete = "BAD_REQUEST",
  non_identifier = "UNAUTHORIZED",
  acces_refuser = "ACCESS_DENIED",
  exception_validation = "VALIDATION_EXCEPTION",
  exception = "EXCEPTION",
  role_invalide = "INVALID_ROLES",
  identifiant_iccorrect = "INVALID_CREDENTIALS",
  introuvable = "NOT_FOUND",
  mail_dupliquer = "DUPLICATE_EMAIL",
  reference_dupliquer = "DUPLICATE_REFERENCE",
  telephone_dupliquer = "DUPLICATE_TELEPHONE",
  SESSION_TIMED_OUT = "SESSION_TIMED_OUT",
  SESSION_CONFIRMATION_NEED = "SESSION_CONFIRMATION_NEED",
  SESSION_CODE_EXPIRED = "SESSION_CODE_EXPIRED",
  SESSION_INVALID = "SESSION_INVALID"
}


export const MOIS = [
  { value: 1, label: 'Janvier' },
  { value: 2, label: 'Février' },
  { value: 3, label: 'Mars' },
  { value: 4, label: 'Avril' },
  { value: 5, label: 'Mai' },
  { value: 6, label: 'Juin' },
  { value: 7, label: 'Juillet' },
  { value: 8, label: 'Août' },
  { value: 9, label: 'Septembre' },
  { value: 10, label: 'Octobre' },
  { value: 11, label: 'Novembre' },
  { value: 12, label: 'Décembre' }
];
