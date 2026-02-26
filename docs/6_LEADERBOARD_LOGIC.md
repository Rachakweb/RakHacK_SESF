# 🏆 6. RakHacK SESF - Leaderboard Calculation Logic

The Gamified Awareness Leaderboard acts as a positive reinforcement tool for security training. By mapping risk scores back to departments and individuals, it provides actionable metrics for the organization.

---

## 1. Gamification System Architecture

- **Baseline Score:** Every target and department begins at `100` points (maximum security health).
- **Points Deduction (Risky Behavior):** Actions during a simulation lower the score.
- **Points Reward (Good Behavior):** Identifying and reporting the simulation using the internal reporting tool increases the score.

---

## 2. Risk Scoring Matrix

When a tracking event occurs, points are adjusted based on the severity of the interaction:

| Event Type                    | Action               | Point Adjustment | Module Origin |
|-------------------------------|----------------------|------------------|---------------|
| `Simulation Sent`             | Target receives simulation | `0` (Ignored) | Any           |
| `Reported to IT`              | Target clicks "Phish Alert" add-in | `+10` | Any |
| `Link Clicked / QR Scanned`   | Target navigates to URL | `-15` | SMS, QR |
| `File Opened`                 | Target executes decoy file | `-20` | USB |
| `Data Submitted`              | Target enters dummy creds | `-30` | Web Form / SMS |
| `Completed Training`          | Clicked "I Understand" on landing | `+5` | Any |

*Note: Individual scores are capped between `0` and `100`.*

---

## 3. Data Processing & Calculation Flow

To avoid calculating department averages on-the-fly for every dashboard load, we use an asynchronous aggregation pattern.

1. **Trigger:** A new `TrackingEvent` is written to MongoDB.
2. **Target Update Engine:**
   - Fetch current `Target` record.
   - Adjust `risk_score` according to the Matrix.
   - Save updated Target record.
3. **Department Aggregation Engine (Cron / Background Task):**
   - Runs every 5 minutes or directly triggered by significant score changes.
   - Aggregates all targets grouped by `department`.
   - Calculates the average score.
   - Updates the `DepartmentLeaderboard` schema.

---

## 4. Leaderboard Ranking UI Component Design

The Leaderboard page in the React frontend visualizes this data securely.

### Leaderboard Tiers
- **Elite Shield (Score 90-100):** Green gradient indicator. Excellent awareness.
- **Warning Zone (Score 70-89):** Yellow/Orange indicator. Needs refresher training.
- **Critical Risk (Score < 70):** Red pulsing indicator. Mandatory immediate intervention.

### Recharts Integration
- **Department Comparison (Bar Chart):** Ranks departments from highest (left) to lowest (right).
- **Behavioral Trends (Line Chart):** Tracks the average score of a department over the past 6 simulation cycles.
  
*Ethics Note: Individual target scores in the "Warning" and "Critical" zones should only be visible to Admins/Managers to prevent public shaming.*
