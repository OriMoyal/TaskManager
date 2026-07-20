# TaskFlow — מערכת ניהול משימות (Task Manager)
פרויקט קורס — אפליקציית ווב לניהול משימות בסגנון **Kanban**, עם אימות משתמשים, לוחות עבודה, עמודות, משימות, תגובות (לייקים), שמירת משימות, אזור אישי, דף אדמין ושמירת נתונים בענן באמצעות **Firebase**.

---

## תוכן עניינים

1. [סקירת הפרויקט](#1-סקירת-הפרויקט)
2. [יכולות עיקריות](#2-יכולות-עיקריות)
3. [טכנולוגיות וספריות](#3-טכנולוגיות-וספריות)
4. [מבנה האפליקציה](#4-מבנה-האפליקציה)
5. [מודל הנתונים](#5-מודל-הנתונים)
6. [אימות, הרשאות ותפקידים](#6-אימות-הרשאות-ותפקידים)
7. [ניתוב (Routes)](#7-ניתוב-routes)
8. [ארכיטקטורה וזרימת נתונים](#8-ארכיטקטורה-וזרימת-נתונים)
9. [התקנה והרצה](#9-התקנה-והרצה)
10. [Firebase ו-Cloud Functions](#10-firebase-ו-cloud-functions)

---

## 1. סקירת הפרויקט

**TaskFlow** היא מערכת לניהול משימות המאפשרת למשתמשים מחוברים ליצור **לוחות (Boards)**, לחלק אותם ל**עמודות (Columns)** ולהוסיף **משימות (Tasks)** שניתן לגרור בין עמודות (Drag & Drop).

המערכת בנויה כ־SPA (Single Page Application) ב־**React + TypeScript**, עם ממשק מודרני מבוסס **Material UI**, ושמירת נתונים ב־**Cloud Firestore** + אימות דרך **Firebase Authentication**.

### מטרות הפרויקט

- ליישם אפליקציית React מלאה עם ניתוב, Context, טפסים וולידציה
- לעבוד מול Backend בענן (Firebase) ולא רק עם נתונים מקומיים
- להדגים תכונות מתקדמות: Drag & Drop, הרשאות לפי תפקיד, אדמין, ו־Cloud Functions
- לספק חוויית משתמש נוחה (Dark/Light mode, התראות, עיצוב רספונסיבי)

---

## 2. יכולות עיקריות

### ניהול לוחות (Boards)
- יצירה, עריכה ומחיקה של לוחות
- מעבר ללוח ספציפי לתצוגת Kanban
- הרשאות ניהול לפי יוצר הלוח / אדמין

### לוח Kanban
- עמודות דינמיות לכל לוח (יצירה / עריכה / מחיקה)
- משימות בכל עמודה עם פרטים: כותרת, תיאור, סטטוס, עדיפות, תאריך יעד והקצאה למשתמש
- **גרירת משימות** בין עמודות באמצעות `@dnd-kit`
- מעבר לדף פרטי משימה

### משימות — אינטראקציות חברתיות
- **לייק / דיסלייק** על משימות
- **שמירת משימה** לרשימה אישית (`savedByUsers`)
- סטטוסים: `pending` / `in-progress` / `completed`
- עדיפויות: `low` / `medium` / `high`

### אזור אישי (Personal)
- לשונית **My tasks** — משימות שהוקצו למשתמש המחובר
- לשונית **Saved tasks** — משימות שנשמרו

### אימות משתמשים
- הרשמה (Register) והתחברות (Login)
- ולידציה עם **Joi** + **React Hook Form**
- נתיבים מוגנים (`ProtectedRoute`) — גישה רק למשתמש מחובר
- ניתוק (Logout)

### אדמין (Admin)
- גישה מוגבלת למשתמשים עם `role: "admin"`
- צפייה בכל המשתמשים
- **חסימה / ביטול חסימה** של משתמשים
- **מחיקה מלאה** של משתמש (פרופיל + נתונים קשורים; מחיקת Auth דרך Cloud Function)

### דפים נוספים
- **About** — מידע על המערכת
- **Contact** — שליחת הודעת יצירת קשר ל־Firestore
- **404** — דף לא נמצא

### UX
- מצב כהה / בהיר (Dark / Light)
- התראות (Snackbars)
- תפריט ניווט רספונסיבי (כולל Drawer למובייל)
- ברכת זמן לפי שעה + שם המשתמש בכותרת

---

## 3. טכנולוגיות וספריות

| תחום | טכנולוגיה |
|------|-----------|
| Frontend | React 19, TypeScript |
| Build tool | Vite |
| UI | Material UI (MUI), Emotion |
| Routing | React Router DOM |
| טפסים וולידציה | React Hook Form, Joi, `@hookform/resolvers` |
| State / Data fetching | Redux Toolkit, TanStack React Query |
| Backend / DB | Firebase Auth, Cloud Firestore |
| Server logic | Firebase Cloud Functions (Node 20) |
| Drag & Drop | `@dnd-kit/react` |
| Lint | ESLint |

---

## 4. מבנה האפליקציה

```
TaskManager/
├── functions/                 # Cloud Functions (מחיקת משתמש מ-Auth)
│   └── index.js
├── src/
│   ├── components/            # רכיבי UI (Kanban, כרטיסי משימה, דיאלוגים וכו')
│   ├── config/                # הגדרות Firebase ו-bootstrap לאדמין
│   ├── hooks/                 # Custom hooks (boards, columns, tasks)
│   ├── layout/                # Header, Footer, Layout, Main
│   ├── pages/                 # דפי האפליקציה
│   ├── providers/             # Context: User, Theme, Snack
│   ├── router/                # Routes, ProtectedRoute, AdminRoute
│   ├── services/              # שכבת גישה לנתונים ב-Firestore
│   ├── store/                 # Redux store
│   ├── theme/                 # ערכת עיצוב
│   ├── types/                 # טיפוסי TypeScript
│   ├── utils/                 # פונקציות עזר (הרשאות, תגובות)
│   ├── App.tsx                # עץ Providers + Router
│   ├── main.tsx
│   └── README.md              # תיעוד הפרויקט
├── firestore.rules            # כללי אבטחה ל-Firestore
├── firebase.json
└── package.json
```

---

## 5. מודל הנתונים

### User
- `id`, `email`, `displayName`
- `role`: `"user"` | `"admin"`
- `blocked`: האם המשתמש חסום
- שדות אופציונליים: `firstName`, `lastName`, `phone`, `address`

### Board
- `id`, `title`, `createdByUserId`

### Column
- `id`, `boardId`, `title`, `order`, `createdByUserId`

### Task
- `id`, `columnId`, `title`, `description`
- `assignedUserId`, `createdByUserId`
- `status`, `priority`, `dueDate`, `createdAt`
- `likes[]`, `dislikes[]`, `savedByUsers[]`

### ContactMessage
- הודעות שנשלחות מדף Contact ונשמרות ב־Firestore

---

## 6. אימות, הרשאות ותפקידים

### תהליך התחברות
1. המשתמש נרשם / מתחבר דרך Firebase Authentication
2. נוצר / נטען מסמך משתמש באוסף `users` ב־Firestore
3. `UserProvider` מספק את המשתמש לכל האפליקציה
4. נתיבים מוגנים בודקים שיש משתמש מחובר (ולא חסום)

### תפקידים
| תפקיד | יכולות |
|--------|--------|
| `user` | ניהול לוחות/משימות שלו, תגובות, שמירה, יצירת קשר |
| `admin` | כל יכולות המשתמש + גישה ל־`/admin`, חסימה ומחיקת משתמשים |

### אבטחה
- `firestore.rules` מגדירים מי יכול לקרוא / לכתוב לכל אוסף
- עדכוני תגובות על משימה מוגבלים לשדות `likes` / `dislikes` / `savedByUsers`
- מחיקת משתמש מ־Firebase Auth מתבצעת ב־Cloud Function שרק אדמין יכול לקרוא לה

---

## 7. ניתוב (Routes)

| נתיב | דף | הגנה |
|------|-----|------|
| `/` | Boards — רשימת לוחות | Protected |
| `/boards/:boardId` | לוח Kanban | Protected |
| `/personal` | אזור אישי (משימות שלי / שמורות) | Protected |
| `/task/:id` | פרטי משימה | Protected |
| `/about` | אודות | Protected |
| `/contact` | יצירת קשר | Protected |
| `/admin` | ניהול משתמשים | Protected + Admin |
| `/login` | התחברות | ציבורי |
| `/register` | הרשמה | ציבורי |
| `/*` | 404 | — |

---

## 8. ארכיטקטורה וזרימת נתונים

```
UI (Pages / Components)
        ↓
Custom Hooks (useBoards, useColumns, useTasks)
        ↓
Services (Firestore CRUD)
        ↓
Firebase (Auth + Firestore)
```

### Providers בעץ האפליקציה (`App.tsx`)
1. **Redux Provider** — state גלובלי
2. **React Query** — ניהול שאילתות / cache
3. **BrowserRouter** — ניתוב
4. **UserProvider** — משתמש מחובר
5. **ProjectThemeProvider** — Dark / Light
6. **SnackProvider** — הודעות למשתמש
7. **Layout + Router** — מעטפת ומסכים

שכבת ה־Services מבודדת את הלוגיקה של Firebase מה־UI, כך שהרכיבים עובדים מול פונקציות ברורות (`getBoards`, `addTask`, `toggleReaction` וכו').

---

## 9. התקנה והרצה

### דרישות מקדימות
- Node.js (מומלץ גרסה עדכנית LTS)
- חשבון Firebase עם פרויקט מוגדר (Authentication + Firestore)

### התקנת תלויות

```bash
npm install
```

### הרצה בסביבת פיתוח

```bash
npm run dev
```

האפליקציה תיפתח בכתובת המקומית ש־Vite מציג (בדרך כלל `http://localhost:5173`).

### בנייה לפרודקשן

```bash
npm run build
```

### תצוגה מקדימה של ה־build

```bash
npm run preview
```

### Lint

```bash
npm run lint
```

### הגדרת Firebase בפרויקט
יש לוודא שקובץ ההגדרות ב־`src/config/firebase.ts` מכיל את פרטי הפרויקט של Firebase (API key, projectId וכו'), ושאפשרויות **Email/Password** מופעלות ב־Authentication.

---

## 10. Firebase ו-Cloud Functions

### Firestore Rules
הקובץ `firestore.rules` מגדיר את מדיניות האבטחה של המסד. מומלץ לפרוס את הכללים לפרויקט Firebase לפני בדיקה מלאה:

```bash
firebase deploy --only firestore:rules
```

### Cloud Functions
בתיקייה `functions/` קיימת פונקציה `adminDeleteAuthUser`:
- נקראת ע״י אדמין בלבד
- מוחקת את המשתמש מ־Firebase Authentication
- רצה באזור `me-west1`

התקנה ופריסה (אופציונלי, נדרש למחיקת Auth מלאה):

```bash
cd functions
npm install
cd ..
firebase deploy --only functions
```

> אם ה־Function לא פרוסה, מחיקת משתמש מהאדמין עדיין תמחק את נתוני Firestore, אך ייתכן שחשבון ה־Auth יישאר — ואז יש למחוק ידנית מ־Firebase Console.


## מחבר

**אורי מויאל** — פרויקט TaskFlow / TaskManager
)
