---
paths:
  - "client/src/components/**"
  - "client/src/pages/**"
  - "client/src/theme/**"
  - "client/src/styles/**"
  - "client/index.html"
---

# UI компоненти и екрани (client)

## Стилове — inline обекти с токени от `theme`
```jsx
import { theme } from "@/theme/theme";

<p style={{ fontFamily: theme.font.text, fontSize: theme.size.md, color: theme.text }} />
<section style={{ padding: theme.space.lg, borderRadius: theme.radius.md, background: theme.surface }} />
```
- Цветовете в `theme` са **CSS променливи**: `theme.text = "var(--color-text)"`. Стойностите за всяка тема са в `theme/palettes.js` (`light`, `dark`, `lightMore`, `darkMore`). Нов цвят → нова променлива в четирите палитри + ключ в `theme.js` + проверка на контраста.
- Reset-ът е inline: `margin: 0` на `h1`–`h6` и `p`, `font: "inherit"` + `background` / `color` от `theme` на `input` / `select` / `button`, `color: theme.primaryText` на линкове. Скрит текст за екранни четци → `style={srOnly}` от `theme.js`.
- Размери на текст, отстъпи и радиуси в **`rem`** (никога `px` за текст) — увеличението на текста мащабира root `font-size`.
- Ако липсва токен → **добави го в `theme.js`**, не пиши hex/число на място.
- Повтарящ се стил в файл → `const card = { ... }` на module level.
- Без Tailwind, без CSS Modules, без styled-components, без `<style>` в компоненти.

## `styles/global.css` — кратък, само това, което inline не може
- `box-sizing` за всички елементи
- `:focus-visible` за всички интерактивни елементи (outline 3px, контраст ≥ 3:1) — **никога** `outline: none` без заместител
- hover / active — в `@media (hover: hover)`, чрез класовете `oz-btn`, `oz-card-link` (+ `a:hover`)
- `.oz-skip-link` — само позицията (показва се при `:focus`); външният вид е inline
- `@media (prefers-reduced-motion: reduce)` — спира анимациите и transitions (с `!important`, за да бие inline)
- `@media (forced-colors: active)` — рамки и фокус остават видими
- Нов клас или правило тук **само** ако е pseudo-клас, media query или `prefers-*`. Цветове, отстъпи, размери и reset не идват тук.

**Капан:** inline стилът бие класа. Свойство, което `global.css` сменя при hover/focus (напр. `background`, `color`, `textDecoration`), **не се задава inline** на същия елемент — задава го класът.

## Адаптивност
1. Първо гъвкав layout, който работи inline без breakpoint:
   `gridTemplateColumns: "repeat(auto-fit, minmax(min(18rem, 100%), 1fr))"`, `flexWrap: "wrap"`, `fontSize: "clamp(1.75rem, 4vw, 2.5rem)"`, `maxWidth: "65ch"` за текст.
2. `useBreakpoint()` (`matchMedia`, с cleanup на listener-а) — само когато се сменя **структурата** (долна лента ↔ странично меню, карти ↔ таблица, master–detail).
3. Hover/pointer поведение — по `(hover: hover)` / `(pointer: coarse)`, не по ширина. Никога по user agent.
4. Мобилно: `100dvh`, не `100vh`; `env(safe-area-inset-*)` при закрепени ленти; цели за докосване ≥ 44px.
5. Провери на 390, 768, 1024 и 1440 px ширина и при 200 % увеличение на текста.

## Структура на компонент
```jsx
export default function ResultCard({ result, onOpen }) {
  // 1. hooks (t(), store селектори, state)
  // 2. производни стойности / handlers
  // 3. return JSX
}
```
- Един компонент на файл, PascalCase = име на файла. Малки помощни под-компоненти в същия файл са ОК, ако не се ползват другаде.
- Props с default стойности в destructuring. Callback props: `onOpen`, `onClose`, `onBack`, `onSubmit`, `onSuccess`.
- Zustand: селектор на поле — `const theme = useUIStore((s) => s.theme);`
- Текст: само `t("key")` — нито една hardcoded дума на български или английски в JSX.

## Достъпност — семантичен HTML преди ARIA
- `<button>` за действия, `<a>` / router `Link` за навигация. Никога `<div onClick>`.
- Една `<h1>` на страница, заглавията без прескачане на нива; `<main>`, `<nav>`, `<header>`, `<footer>`; skip link към `<main>`.
- Всяко поле има `<label htmlFor>`; помощният текст и грешката се връзват с `aria-describedby`; невалидно поле → `aria-invalid="true"`.
- Иконка-бутон → `aria-label`; декоративна иконка → `aria-hidden="true"`; изображение → `alt` (декоративно: `alt=""`).
- Асинхронни съобщения (запазено, грешка, нови резултати) → регион с `aria-live="polite"`.
- Статусът никога не се предава само с цвят — винаги текст + иконка (виж статусите по-долу).
- Модали: фокусът влиза в модала, Esc затваря, фокусът се връща на бутона, който го е отворил; `overscroll-behavior: contain`.
- Не забранявай zoom (`user-scalable=no`, `maximum-scale=1` са забранени).

## Статус на резултат — един компонент `StatusBadge`
| Статус | Текст (bg) | Визуално |
|---|---|---|
| Приложимо | „Може да се отнася за теб“ | токен `status.applicable` + иконка ✓ |
| Нужна е информация | „Нужна е информация“ + бутон към липсващото поле | токен `status.unknown` + иконка ? |
| Неприложимо | „Не се отнася за теб“ (и защо) | токен `status.notApplicable` + иконка − |

## Форми (въпросник, профил, вход)
- Валидация на клиента = копие на валидациите от request DTO-то в `server/`. Обект `fieldErrors`, по едно съобщение на поле, `.trim()` на текст.
- При изпращане с грешки: **обобщение на грешките** най-горе (линкове към полетата) + фокус върху първото невалидно поле. Без `alert()`.
- Една грешка от сървъра — в `ErrorBox` над полетата, от `mutation.error?.message`.
- Бутонът за изпращане е активен до началото на заявката; по време на нея — loading състояние, без втори спинър.
- Правилни `type`, `inputmode`, `autocomplete`, `name`; никога не блокирай paste.
- Незадължителните полета са отбелязани като такива и до чувствителните (доход, здраве, ЕГН) пише **защо** ги питаме.
- Предупреждение при напускане с незапазени промени.

## Екрани с данни
- Всеки екран има loading (първо зареждане — skeleton), error (+ „Опитай отново“ → `refetch()`) и empty състояние.
- `isFetching` на фона → най-много малък индикатор, никога full-screen loader.
- Филтри, избрана сфера, отворен детайл, страница → в URL (query/path), за да работят „Назад“ и споделяне на линк.
- Feedback → `Banner` / `ErrorBox` в UI, не `alert()`. Потвърждение само за опасни действия (изтриване на профил).

## Движение
- Анимират се само `transform` и `opacity`; никога `transition: all`.
- Нищо не се анимира заради скрол (без reveal / fade-in / parallax в приложението).
- Цикъл над 5 s има пауза; при `prefers-reduced-motion` всичко стои и нищо не остава скрито.
