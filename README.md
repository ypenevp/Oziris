# Oziris

[![Server](https://img.shields.io/badge/server-Spring_Boot-brightgreen.svg?logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![Language](https://img.shields.io/badge/language-Java_25-E76F00.svg?logo=openjdk&logoColor=white)](https://openjdk.org/projects/jdk/25/)
[![Client](https://img.shields.io/badge/client-React-1E88E5.svg?logo=react&logoColor=white)](https://react.dev)
[![Database](https://img.shields.io/badge/database-PostgreSQL-336791.svg?logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![AI](https://img.shields.io/badge/AI-Ollama_%7C_BgGPT-black.svg?logo=ollama&logoColor=white)](https://ollama.com)
[![License](https://img.shields.io/badge/license-MIT-yellow.svg)](LICENSE)

> **Oziris** is a civic web platform for Bulgarian citizens. A citizen fills in a short profile, and the platform shows the rights, benefits and legal obligations that apply to them, together with the deadlines and official sources. The rules come from Bulgarian government institutions and are re-checked automatically every night.

### The problem

The Bulgarian state offers hundreds of rights, allowances and benefits. Information about them is spread across many institutional websites and written in legal language. Most people find out about a right only by chance, and obligations with distant deadlines, such as renewing an identity card, are easy to forget.

### Our solution

Instead of citizens searching for their rights, Oziris brings the rights to them. It collects official documents, turns legal provisions into machine-readable rules and matches them against each citizen's profile. Every result links back to its official source. Deadlines go into a personal calendar and email reminders are sent before they expire. See the [key features](#key-features) for details.

---

## Key Features

Oziris combines an automated legal-data pipeline with a deterministic rules engine and a citizen-facing web application. The main functionalities are:

- **Citizen accounts.** Registration with email verification, secure sign-in, and password recovery.
- **Citizen profile.** A guided questionnaire covers age, family, children, employment, education, region, income and documents. Protected fields (date of birth, sex, citizenship) can only be corrected by an administrator.
- **Personalised rights and obligations.** Each rule is evaluated against the profile with three possible outcomes: applicable, not applicable, or more data needed. When data is missing, the platform asks for exactly the fields it needs.
- **Transparent results.** Every result shows the responsible institution, the legal basis, the required documents and a link to the official source.
- **Official data collection.** A scheduled job collects documents from the Social Assistance Agency (ASP) and the Administrative Register (IISDA) in HTML and PDF. Changes are detected through content hashing and stored as new versions.
- **AI-assisted rule extraction.** A local BgGPT model, served by Ollama, converts legal text into structured JSON rules. Each rule is validated against a schema and against evidence quoted from the source before it can be approved.
- **Deadline calendar and reminders.** Obligations with dates appear in a personal calendar, can be marked as completed and trigger email reminders a configurable number of days in advance.
- **Life-event simulator.** Shows which rights and obligations a citizen would gain or lose after an event such as starting a job, getting married or having a child. The real profile stays unchanged until the citizen applies the event.
- **Administration panel.** Administrators review AI-generated rules, monitor data collection and manage users.

> [!NOTE]
> Results are informational. The competent institution makes the final decision on every right and benefit, which is why each result links to its official source.

> [!IMPORTANT]
> AI-generated rules are not shown to citizens until they pass validation and are approved by an administrator.

---

## Application Preview

![Home dashboard](docs/images/home.png)
*Home dashboard: the nearest deadline and the rights and obligations that apply to the citizen's profile.*

![Deadline calendar](docs/images/calendar.png)
*Deadline calendar with email reminder settings and the obligations due on the selected day.*

![Life-event simulator](docs/images/simulation.png)
*Life-event simulator: starting a job adds new rights and removes the obligations that no longer apply.*

---

## Documentation

| Document | Description |
| --- | --- |
| [API Endpoints](docs/api/API_Endpoints.md) | REST API reference for all backend modules: authentication, profile, data collection, rule administration, eligibility, calendar, notifications and simulation. Includes roles, error format and request/response examples. |
| [Project Presentation](docs/presentation/Oziris_Presentationv2.html) | Interactive presentation covering the problem, the solution, the main features and the software architecture. Download the file and open it in a browser; use the arrow keys to navigate. |

---

## Tech Stack

| Component | Technology | Version |
| --- | --- | --- |
| Backend language | Java | 25 |
| Backend framework | Spring Boot | 4.2.0 |
| Frontend | React | 19.3 |
| Frontend build tool | Vite | 8.4 |
| Database | PostgreSQL | 18 |
| Local AI runtime | Ollama | 0.40 |
| Language model | BgGPT (Gemma 3, 12B) | 3.0 |

---

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
