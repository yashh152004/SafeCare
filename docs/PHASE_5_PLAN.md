# Phase 5: Radiation Safety (branch: alvia)

## Rules
| Who | What is added up | Amber from | Red from |
|---|---|---|---|
| Doctor, nurse, safety officer | Last 12 months | 20 mSv | 30 mSv |
| Astronaut | Whole career | 400 mSv | 600 mSv |

Demonstration values only. Totals and colours are calculated, never saved. Only ACTIVE accounts are tracked.

## API
| Method | Path | Who |
|---|---|---|
| POST | /api/doses | Safety officer |
| GET | /api/doses/summary | Safety officer |
| GET | /api/doses/recent | Safety officer (new: add to API_CONTRACTS.md) |
| GET | /api/doses/me | Tracked user, own data only |

## Steps
- [Done] 1. Server code and table, checked with `mvn test`
- [ ] 2. Website service (`radiationService.ts`)
- [ ] 3. Radiation Management screen (form and recent readings)
- [ ] 4. Exposure Summary screen
- [ ] 5. My Radiation screen (astronaut)
- [ ] 6. Safety officer and astronaut dashboards
- [ ] 7. Test everything, then open a pull request

## To agree with the team
- Add the dose_readings table to the shared database.
- `apiClient.ts` needs `withXSRFToken: true` (saving fails with 403 without it).
- Doctors and nurses have no My Radiation page yet; adding it changes the shared router.
- Logging each saved reading to the activity history waits for Phase 6.