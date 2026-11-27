---
paths:
  - "client/src/store/**"
---

# Zustand stores (client)

## Какво отива в store
- **Само client state:** сесия (`AuthStore`), предпочитания и UI състояние (`UIStore`: тема, контраст, размер на текста, език, отворен модал), локална чернова на въпросника.
- **Не:** профил, резултати, правила, известия — те идват от API → TanStack Query hook.

## Форма
```js
import { create } from "zustand";

const useUIStore = create((set) => ({
  theme: "system", // "system" | "light" | "dark"
  textScale: 1,    // 1 | 1.25 | 1.5

  setTheme: (theme) => set({ theme }),
  setTextScale: (textScale) => set({ textScale }),
}));

export default useUIStore;
```
- Файл `XStore.js`, hook `useXStore`, `export default`.
- Actions са вътре в store-а; компонентите не викат `set` директно.
- Async action → `try/catch/finally`, state остава консистентен при грешка.
- Извън React (apiClient, services) → `useAuthStore.getState()`, никога hook.
- В компонент → селектор на поле: `useUIStore((s) => s.theme)`.

## Токени и сесия
- Токени **никога** в `localStorage` / `sessionStorage` (четат се при XSS).
- Предпочитано: refresh токен в **httpOnly, Secure, SameSite** cookie, сложено от бекенда; access токенът — само в паметта (`AuthStore`, без persist).
- Начинът се договаря с бекенда — **питай**, преди да пишеш auth код, ако в `server/` още няма auth.
- При logout или неуспешен refresh → `queryClient.clear()` и нулиране на сесията — само тук, не в компоненти.
- Мрежова грешка при refresh **не** е невалиден токен → не разлогвай (грешката от CaTch да не се повтаря).

## Persist
- `UIStore` (тема, контраст, размер на текста, език) → `persist` с `localStorage`, ключ `oz-prefs`. Не са тайна.
- Същият ключ се чете от inline скрипта в `index.html`, за да се сложат `data-theme` / `data-contrast` / размерът преди първия render — при промяна на формата обнови и скрипта.
- Чернова на въпросника може да се пази локално само ако не съдържа чувствителни данни (доход, здраве, ЕГН) — иначе само в паметта или на сървъра.
