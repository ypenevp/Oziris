---
paths:
  - "client/src/services/**"
  - "client/src/hooks/**"
  - "client/src/lib/**"
  - "client/src/mocks/**"
---

# API слой и data hooks (client)

## Слоеве
```
компонент → hook (hooks/useResults.js, TanStack Query) → service (services/results.js) → apiClient
```
- **service** = чисти функции, които викат `api.get/post/...` и връщат данни или хвърлят `ApiError`. Без React, без UI, без `alert`, без навигация.
- **hook** = `useQuery` / `useMutation` около service функциите + query keys + invalidation.
- **компонент** = вика hook-а и показва `isLoading` / `error.message` / данните.

## apiClient (`services/apiClient.js`) — какво трябва да прави
- Base URL **само** от `import.meta.env.VITE_API_URL`.
- Auth: начинът се взима от бекенда, когато го има (httpOnly cookie → `credentials: "include"`; Bearer → header от `AuthStore`, токенът е в паметта). При 401 — **един** refresh и повторение на заявката; неуспешен refresh → logout.
- `Accept-Language` по текущия език на интерфейса.
- Чете body безопасно (`text()` → `JSON.parse` в `try/catch`), проверява `response.ok`, хвърля `ApiError` със `status`, `message` (човешкият текст от сървъра) и `data` (вкл. `fieldErrors` при 400).
- Мрежова грешка → ясно съобщение („Няма връзка със сървъра.“ през i18n ключ), не суров `TypeError`.
- Подава `signal` (отмяна при unmount).
- Общите правила за `fetch` → skill `fetch-api` (примерите там са с `EXPO_PUBLIC_API_URL` — тук е `import.meta.env.VITE_API_URL`).

## Именуване
- Файл на домейн: `services/profile.js`, `services/results.js`, `services/rules.js`, `services/lifeEvents.js`.
- Функции: глагол + съществително — `getProfile`, `updateProfile(payload)`, `getResults(area)`, `getRule(id)`.
- Hooks: `useProfile`, `useUpdateProfile`, `useResults(area)`, `useRule(id)`. Всички hooks на домейна в един файл заедно с key factory-то.
- Query keys: `resultKeys = { all, byArea: (area) => [...], detail: (id) => [...] }`. Ключът съдържа всичко, от което зависи заявката.

## Правила
- Endpoint, метод, body и форма на отговора → от **контролера/DTO-то в `server/`**, не се измислят. Липсва endpoint → кажи; временен mock само в `mocks/` с коментар `// MOCK — replace with GET /api/...`.
- `queryFn` подава `signal`; хвърля при грешка (никога не връща `{ ok: false }`).
- **Профилът влияе на резултатите:** `useUpdateProfile` → `onSuccess` invalidate-ва и `profileKeys.all`, и `resultKeys.all` (вкл. dashboard обобщението).
- На уеб не настройвай ръчно `focusManager` / `onlineManager` (това е за React Native) — браузърът го прави сам.
- При logout → `queryClient.clear()` (на едно място, в `AuthStore`), за да не остане чужд кеш.
- Никога `console.log` на body с пароли, токени или профилни данни (ЕГН, доход, здраве). Грешки се логват само със `status` и `message`.
- Лични данни не се слагат в URL / query параметри.
