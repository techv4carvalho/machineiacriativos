export const ACCESS_LIMITS = {
  collaborator: {
    projects: 10,
    calendars: 10,
    images: 100,
    posts_per_calendar: 15
  },
  squad_adm: {
    projects: 50,
    calendars: 50,
    images: 100,
    posts_per_calendar: 15
  },
  adm_master: {
    projects: 999999,
    calendars: 999999,
    images: 999999,
    posts_per_calendar: 999999
  }
};

export type AccessLevel = keyof typeof ACCESS_LIMITS;
