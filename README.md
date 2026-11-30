# Nexus ERP — Frontend

Figma dizaynı (ERP-system-Zarifa) əsasında hazırlanmış, backend inteqrasiyasına hazır React/TypeScript ERP frontend-i.

## Texnologiyalar
- **React 19 + TypeScript + Vite** — sürətli build, tip təhlükəsizliyi
- **React Router v6** — client-side routing, qorunan (protected) marşrutlar
- **Zustand** — auth / POS-səbət / toast state-i (yüngül, boilerplate-siz)
- **Tailwind CSS v4** — Figma-dan çıxarılmış design token-lər (`src/index.css`) üzərində
- **Recharts** — Dashboard və hesabat qrafikləri

## İşə salmaq

```bash
npm install
npm run dev      # inkişaf
npm run build    # production build (dist/)
npm run lint     # oxlint
```

## Arxitektura

```
src/
  types/entities.ts        # BÜTÜN backend kontraktı bu faylda təsvir olunub
  services/                # UI -> services/* -> (gələcəkdə) backend
    apiError.ts             # vahid error kod xəritəsi + insan-oxunaqlı mesajlar
    mockData.ts              # YALNIZ mock — backend hazır olduqda silinəcək
    catalogService.ts         # kateqoriya + məhsul CRUD
    warehouseService.ts        # qəbul/transfer/sayım/silinmə
    salesService.ts             # pərakəndə/POS/qaytarma/hesabatlar
    authService.ts               # login/logout/session/filial dəyişmə
  store/                    # Zustand: authStore, cartStore, toastStore
  components/
    ui/                     # design system: Button, Table, Modal, Tabs, Stepper...
    layout/                 # Sidebar, Header, ProfileMenu, PageHeader, AppLayout
  pages/                    # hər Figma ekranı üçün bir səhifə
```

**Backend inteqrasiyası üçün YALNIZ `src/services/*.ts` daxilindəki funksiyaların
gövdəsi dəyişməlidir** — mock-u real `fetch`/axios çağırışı ilə əvəz edin.
UI komponentləri servis funksiyalarının imzasından asılıdır, mock-un daxili
implementasiyasından yox — bu addım UI-ə toxunmadan edilə bilər.

## Backend-in təqdim etməli olduğu endpoint-lər (təxmini)

| Modul | Endpoint-lər |
|---|---|
| Auth | `POST /auth/login`, `POST /auth/logout`, `GET /auth/session`, `POST /auth/switch-branch` |
| Kateqoriyalar | `GET /categories`, `POST /categories` |
| Məhsullar | `GET /products` (filter/sort/pagination), `POST /products`, `PATCH /products/:id`, `DELETE /products/:id`, `POST /products/bulk-delete` |
| Qəbul Aktı | `GET /receiving`, `POST /receiving/:id/confirm` |
| Transfer | `GET /transfers?status=`, `POST /transfers`, `POST /transfers/:id/accept` |
| Sayım | `GET /count/active`, `PATCH /count/:sessionId/lines/:lineId`, `POST /count/:sessionId/confirm` |
| Silinmə | `GET /writeoffs`, `POST /writeoffs` |
| Pərakəndə satış | `GET /retail-sales?status=`, `POST /retail-sales` |
| POS | `GET /pos/products`, `POST /pos/sales` |
| Qaytarma | `GET /returns`, `GET /returns/find?saleNo=`, `POST /returns` |
| Hesabatlar | `GET /reports/fifo`, `GET /reports/dashboard`, `GET /reports/sales` |

Dəqiq request/response formatı `src/types/entities.ts`-də təsvir olunub — backend
bu tiplərə uyğun JSON qaytardıqda inteqrasiya birbaşa mümkündür.

## Hazır olan hissələr
- Bütün 13 Figma ekranı + login/profil/404: naviqasiya, filtrlər, sort, pagination,
  bulk seçim, CRUD modalları, stepper (Qəbul Aktı), tab-based statuslar (Transfer,
  Pərakəndə Satış), POS səbət məntiqi, geri qaytarma axını.
- Hər əsas data komponenti üçün loading (skeleton) / empty / error / populated state-ləri.
- Forma validasiyaları (required, tip, təkrarlanan SKU, mənfi say və s.) və
  "yadda saxlanmamış dəyişikliklər" xəbərdarlığı (Məhsul formu).
- Vahid error handling: 400/401/403/404/409/422/500/network/timeout üçün
  istifadəçiyə anlaşıqlı mesajlar (`services/apiError.ts`).
- Route-level code splitting (`React.lazy`) — performans üçün.

## Mock data harada istifadə olunur
`src/services/mockData.ts` — bütün siyahılar, hesabatlar və istifadəçi məlumatı
buradan gəlir. Bu fayl və servis funksiyalarının daxili gövdəsi xaricində heç bir
yerdə mock data-ya istinad yoxdur.

## Diqqət edilməli məsələlər / açıq suallar
1. **"Satış Hesabatı"** səhifəsi üçün Figma ekranı təqdim olunmayıb — mövcud
   hesabat dizaynına (FIFO) uyğun texniki struktur quruldu, lakin dəqiq sütun/filtr
   tərkibi Figma və ya biznes tələbi gələndə yenidən baxılmalıdır.
2. **Permission sistemi** — `User.permissions` tipi hazırdır, lakin backend
   konkret rol/icazə strukturunu təqdim etməyənə qədər UI-da tətbiq edilməyib.
3. **Auth strukturu** (JWT/cookie/session) backend tərəfindən müəyyənləşənə qədər
   `authService.ts` sadə mock sessiya istifadə edir — inteqrasiya nöqtəsi izolə olunub.
